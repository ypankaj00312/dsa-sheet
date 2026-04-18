const bcrypt = require('bcryptjs');
const Topic = require('./models/Topic');
const Problem = require('./models/Problem');
const User = require('./models/User');

const sampleData = [
  {
    chapter: 'Arrays',
    title: 'Array Fundamentals',
    description: 'Core array operations and patterns',
    problems: [
      {
        title: 'Two Sum',
        description: 'Find two numbers that add to target.',
        difficulty: 'Easy',
        youtubeLink: 'https://www.youtube.com/watch?v=KLlXCFG5TnA',
        practiceLink: 'https://leetcode.com/problems/two-sum/',
        articleLink: 'https://en.wikipedia.org/wiki/Subset_sum_problem'
      },
      {
        title: 'Subarray Sum Equals K',
        description: 'Sum over subarrays with target value.',
        difficulty: 'Medium',
        youtubeLink: 'https://www.youtube.com/watch?v=fFVZt-6sgyo',
        practiceLink: 'https://leetcode.com/problems/subarray-sum-equals-k/',
        articleLink: 'https://www.geeksforgeeks.org/subarray-sum-equals-k/'
      }
    ]
  },
  {
    chapter: 'Linked Lists',
    title: 'Linked List Traversal & Manipulation',
    description: 'Common linked list patterns and pointers',
    problems: [
      {
        title: 'Reverse Linked List',
        description: 'Reverse a singly linked list in-place.',
        difficulty: 'Easy',
        youtubeLink: 'https://www.youtube.com/watch?v=G0_I-ZF0S38',
        practiceLink: 'https://leetcode.com/problems/reverse-linked-list/',
        articleLink: 'https://www.geeksforgeeks.org/reverse-a-linked-list/'
      },
      {
        title: 'Merge Two Sorted Lists',
        description: 'Merge two sorted linked lists.',
        difficulty: 'Easy',
        youtubeLink: 'https://www.youtube.com/watch?v=XIdigk956u0',
        practiceLink: 'https://leetcode.com/problems/merge-two-sorted-lists/',
        articleLink: 'https://www.geeksforgeeks.org/merge-two-sorted-linked-lists/'
      }
    ]
  }
];

const seedDatabase = async () => {
  const existingTopics = await Topic.countDocuments();
  if (existingTopics === 0) {
    for (const topicData of sampleData) {
      const topic = new Topic({ chapter: topicData.chapter, title: topicData.title, description: topicData.description });
      await topic.save();

      const problems = await Promise.all(
        topicData.problems.map(async problemData => {
          const problem = new Problem({ ...problemData, topic: topic._id });
          await problem.save();
          return problem._id;
        })
      );

      topic.problems = problems;
      await topic.save();
    }
    console.log('Seeded sample topics and problems');
  }

  // Ensure there is at least one Hard problem available even if the DB already had data.
  try {
    const hardCount = await Problem.countDocuments({ difficulty: 'Hard' });
    if (hardCount === 0) {
      const targetTopic =
        (await Topic.findOne({ chapter: 'Arrays', title: 'Array Fundamentals' })) || (await Topic.findOne());

      if (targetTopic) {
        const existingHard = await Problem.findOne({
          title: 'Median of Two Sorted Arrays',
          topic: targetTopic._id
        });

        const hardProblemId =
          existingHard?._id ||
          (
            await Problem.create({
              title: 'Median of Two Sorted Arrays',
              description: 'Find the median of two sorted arrays.',
              difficulty: 'Hard',
              youtubeLink: 'https://www.youtube.com/watch?v=LPFhl65R7ww',
              practiceLink: 'https://leetcode.com/problems/median-of-two-sorted-arrays/',
              articleLink: 'https://www.geeksforgeeks.org/median-of-two-sorted-arrays/',
              topic: targetTopic._id
            })
          )._id;

        const alreadyLinked = (targetTopic.problems || []).some(id => id.toString() === hardProblemId.toString());
        if (!alreadyLinked) {
          targetTopic.problems = [...(targetTopic.problems || []), hardProblemId];
          await targetTopic.save();
        }
      }
    }
  } catch (e) {
    console.error('Hard problem seed skipped:', e.message);
  }

  // Fix incorrect YouTube link for existing DBs (seed sample data only runs on empty DB).
  try {
    await Problem.updateMany(
      { title: 'Subarray Sum Equals K' },
      { $set: { youtubeLink: 'https://www.youtube.com/watch?v=fFVZt-6sgyo' } }
    );
  } catch (e) {
    console.error('YouTube link update skipped:', e.message);
  }

  const existingUser = await User.findOne({ email: 'student@example.com' });
  if (!existingUser) {
    const passwordHash = await bcrypt.hash('Student@123', 10);
    await User.create({ name: 'Student', email: 'student@example.com', password: passwordHash });
    console.log('Seeded default student user: student@example.com / Student@123');
  }
};

module.exports = seedDatabase;
