const LANDMARKS = [
  'Navrangpura Cross Road',
  'Satellite Road',
  'Bopal Circle',
  'Maninagar Station Road',
  'Vastrapur Lake',
  'SG Highway service road',
  'Paldi Bus Stand',
  'Ellis Bridge',
  'Thaltej Junction',
  'Chandkheda Gam',
  'CG Road',
  'Prahlad Nagar',
];

const CITY_CENTER = { lat: 23.0225, lng: 72.5714 };

function jitterCoordinates() {
  const jitter = () => (Math.random() - 0.5) * 0.09; 
  return [CITY_CENTER.lng + jitter(), CITY_CENTER.lat + jitter()];
}

const CATEGORY_TEMPLATES = {
  Pothole: {
    title: 'Deep pothole near {landmark}',
    description:
      'A large pothole has formed near {landmark}, causing traffic slowdowns and posing a real risk to two-wheeler riders, especially after dark. It has been growing steadily since the last spell of rain.',
  },
  Garbage: {
    title: 'Garbage piling up at {landmark}',
    description:
      'Waste bins near {landmark} have not been cleared in several days and are now overflowing onto the pavement, creating a bad smell and attracting stray animals.',
  },
  'Water Leakage': {
    title: 'Water pipeline leaking near {landmark}',
    description:
      'An underground pipeline near {landmark} appears to be leaking continuously, wasting treated water and slowly damaging the road surface above it.',
  },
  'Broken Streetlight': {
    title: 'Streetlight out at {landmark}',
    description:
      'The streetlight at {landmark} has not been working for over a week, leaving the stretch poorly lit and unsafe for pedestrians at night.',
  },
  Drainage: {
    title: 'Blocked drain causing waterlogging at {landmark}',
    description:
      'The stormwater drain near {landmark} is blocked, and the area floods within minutes of any moderate rain, making it impassable for pedestrians.',
  },
  'Illegal Construction': {
    title: 'Unauthorized construction encroaching near {landmark}',
    description:
      'Construction activity near {landmark} appears to be encroaching on the public footpath without any visible permit signage.',
  },
  'Fallen Tree': {
    title: 'Fallen tree blocking the road at {landmark}',
    description:
      'A large tree came down near {landmark} during recent high winds and is partially blocking the road, forcing vehicles into the oncoming lane.',
  },
  'Stray Animal': {
    title: 'Aggressive stray dogs near {landmark}',
    description:
      'A pack of stray dogs has been chasing pedestrians and cyclists near {landmark}, especially in the evening. Several residents have reported near-misses.',
  },
  'Traffic Signal': {
    title: 'Traffic signal malfunctioning at {landmark}',
    description:
      'The traffic signal at {landmark} is stuck on a single light and not cycling correctly, causing congestion and near-collisions during peak hours.',
  },
  Other: {
    title: 'Damaged public bench near {landmark}',
    description:
      'A public bench near {landmark} has a broken seat and exposed metal edges, making it unsafe to use.',
  },
};

const CITIZEN_NAMES = [
  'Priya Shah', 'Rohit Mehta', 'Ananya Iyer', 'Karan Patel', 'Sneha Joshi',
  'Vikram Desai', 'Neha Trivedi', 'Aditya Rao', 'Pooja Nair', 'Arjun Kapoor',
];

const OFFICER_NAME_POOL = [
  'Suresh Chauhan', 'Meera Solanki', 'Ramesh Vyas', 'Kavita Bhatt', 'Nilesh Parmar',
  'Anjali Rathod', 'Deepak Thakkar', 'Rekha Modi', 'Sanjay Pandya', 'Farida Sheikh',
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

module.exports = {
  LANDMARKS,
  CITY_CENTER,
  jitterCoordinates,
  CATEGORY_TEMPLATES,
  CITIZEN_NAMES,
  OFFICER_NAME_POOL,
  pick,
  daysAgo,
};