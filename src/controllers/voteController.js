const prisma = require('../config/database');

// This will be set by the server when initializing
let wsServer = null;

const setWebSocketServer = (server) => {
  wsServer = server;
};

const submitVote = async (req, res) => {
  try {
    const { pollOptionId } = req.body;
    const userId = req.user.id;

    // Check if poll option exists and get poll info
    const pollOption = await prisma.pollOption.findUnique({
      where: { id: pollOptionId },
      include: {
        poll: {
          select: {
            id: true,
            isPublished: true
          }
        }
      }
    });

    if (!pollOption) {
      return res.status(404).json({ error: 'Poll option not found' });
    }

    if (!pollOption.poll.isPublished) {
      return res.status(400).json({ error: 'Cannot vote on unpublished poll' });
    }

    // Check if user has already voted on this poll option
    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_pollOptionId: {
          userId,
          pollOptionId
        }
      }
    });

    if (existingVote) {
      return res.status(400).json({ error: 'You have already voted on this option' });
    }

    // Create the vote
    const vote = await prisma.vote.create({
      data: {
        userId,
        pollOptionId
      },
      include: {
        pollOption: {
          select: {
            id: true,
            text: true,
            pollId: true
          }
        }
      }
    });

    // Get updated poll results
    const pollResults = await prisma.pollOption.findMany({
      where: {
        pollId: pollOption.poll.id
      },
      include: {
        _count: {
          select: {
            votes: true
          }
        }
      }
    });

    const formattedResults = pollResults.map(option => ({
      id: option.id,
      text: option.text,
      voteCount: option._count.votes
    }));

    // Broadcast real-time update to subscribed clients
    if (wsServer) {
      await wsServer.broadcastPollUpdate(pollOption.poll.id);
    }

    res.status(201).json({
      message: 'Vote submitted successfully',
      vote: {
        id: vote.id,
        pollOptionId: vote.pollOptionId,
        pollId: pollOption.poll.id
      },
      pollResults: formattedResults
    });
  } catch (error) {
    console.error('Error submitting vote:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPollResults = async (req, res) => {
  try {
    const { pollId } = req.params;

    // Check if poll exists
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      select: { id: true, isPublished: true }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Get poll results
    const pollResults = await prisma.pollOption.findMany({
      where: {
        pollId
      },
      include: {
        _count: {
          select: {
            votes: true
          }
        }
      }
    });

    const formattedResults = pollResults.map(option => ({
      id: option.id,
      text: option.text,
      voteCount: option._count.votes
    }));

    res.json({
      pollId,
      results: formattedResults
    });
  } catch (error) {
    console.error('Error fetching poll results:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  submitVote,
  getPollResults,
  setWebSocketServer
};
