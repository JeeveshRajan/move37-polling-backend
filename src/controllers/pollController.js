const prisma = require('../config/database');

const createPoll = async (req, res) => {
  try {
    const { question, options } = req.body;
    const creatorId = req.user.id;

    // Create poll with options in a transaction
    const poll = await prisma.$transaction(async (tx) => {
      const newPoll = await tx.poll.create({
        data: {
          question,
          creatorId,
          isPublished: false
        }
      });

      const pollOptions = await Promise.all(
        options.map(option =>
          tx.pollOption.create({
            data: {
              text: option.text,
              pollId: newPoll.id
            }
          })
        )
      );

      return {
        ...newPoll,
        options: pollOptions
      };
    });

    res.status(201).json({
      message: 'Poll created successfully',
      poll
    });
  } catch (error) {
    console.error('Error creating poll:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPoll = async (req, res) => {
  try {
    const { id } = req.params;

    const poll = await prisma.poll.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        options: {
          include: {
            _count: {
              select: {
                votes: true
              }
            }
          }
        }
      }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Format the response to include vote counts
    const formattedPoll = {
      ...poll,
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        voteCount: option._count.votes
      }))
    };

    res.json({ poll: formattedPoll });
  } catch (error) {
    console.error('Error fetching poll:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllPolls = async (req, res) => {
  try {
    const { published } = req.query;
    const whereClause = published === 'true' ? { isPublished: true } : {};

    const polls = await prisma.poll.findMany({
      where: whereClause,
      include: {
        creator: {
          select: {
            id: true,
            name: true
          }
        },
        options: {
          include: {
            _count: {
              select: {
                votes: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Format the response to include vote counts
    const formattedPolls = polls.map(poll => ({
      ...poll,
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        voteCount: option._count.votes
      }))
    }));

    res.json({ polls: formattedPolls });
  } catch (error) {
    console.error('Error fetching polls:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updatePoll = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;
    const userId = req.user.id;

    // Check if poll exists and user is the creator
    const poll = await prisma.poll.findUnique({
      where: { id },
      select: { creatorId: true }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    if (poll.creatorId !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this poll' });
    }

    const updatedPoll = await prisma.poll.update({
      where: { id },
      data: { isPublished },
      include: {
        creator: {
          select: {
            id: true,
            name: true
          }
        },
        options: {
          include: {
            _count: {
              select: {
                votes: true
              }
            }
          }
        }
      }
    });

    // Format the response
    const formattedPoll = {
      ...updatedPoll,
      options: updatedPoll.options.map(option => ({
        id: option.id,
        text: option.text,
        voteCount: option._count.votes
      }))
    };

    res.json({
      message: 'Poll updated successfully',
      poll: formattedPoll
    });
  } catch (error) {
    console.error('Error updating poll:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createPoll,
  getPoll,
  getAllPolls,
  updatePoll
};
