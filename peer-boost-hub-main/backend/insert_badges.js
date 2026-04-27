
import db from './db/index.js';

async function insertBadges() {
  try {
    const badges = [
      { name: "First Steps", description: "Earn your first 10 points", icon: "🌟", points_required: 10 },
      { name: "Helper", description: "Help others with doubts", icon: "🤝", points_required: 25 },
      { name: "Teacher", description: "Share your knowledge", icon: "📚", points_required: 50 },
      { name: "Collaborator", description: "Active participant", icon: "🚀", points_required: 100 },
      { name: "Expert", description: "Master contributor", icon: "👑", points_required: 200 }
    ];

    for (const badge of badges) {
      await db.query(
        'INSERT INTO badges (name, description, icon, points_required) VALUES ($1, $2, $3, $4)',
        [badge.name, badge.description, badge.icon, badge.points_required]
      );
    }

    console.log('Badges inserted successfully');
  } catch (error) {
    console.error('Error inserting badges:', error);
  } finally {
    process.exit();
  }
}

insertBadges();
