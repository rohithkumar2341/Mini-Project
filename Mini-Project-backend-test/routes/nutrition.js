
const express = require('express');
const router = express.Router();

const nutritionData = [
  {
    id: 1,
    title: 'Sports Nutrition',
    description: 'Learn about balanced nutrition to support sports performance.',
    topics: [
      'Balanced meals',
      'Pre-activity nutrition',
      'Post-activity recovery',
    ],
  },
  {
    id: 2,
    title: 'Protein & Recovery',
    description: 'Understand the role of protein in muscle repair and recovery.',
    topics: [
      'Protein-rich foods',
      'Recovery nutrition',
      'Balanced protein sources',
    ],
  },
  {
    id: 3,
    title: 'Hydration',
    description: 'Learn why maintaining hydration is important during physical activity.',
    topics: [
      'Daily hydration',
      'Water during exercise',
      'Hydration after activity',
    ],
  },
  {
    id: 4,
    title: 'Balanced Diet',
    description: 'Explore the major food groups and their role in overall wellness.',
    topics: [
      'Fruits and vegetables',
      'Whole grains',
      'Healthy fats',
      'Protein sources',
    ],
  },
];

router.get('/', (req, res) => {
  res.json({
    success: true,
    nutrition: nutritionData,
  });
});

module.exports = router;
