import API from './api';

export const SUPPORTED_BACKEND_SPORTS = [
  {
    id: 'cricket',
    name: 'Cricket',
    category: 'Team Sports',
    endpoint: '/workouts/cricket',
    tagline: 'Role-tailored conditioning for Batter, Keeper, Fast Bowler & Spin Bowler.',
  },
  {
    id: 'badminton',
    name: 'Badminton',
    category: 'Racket Sports',
    endpoint: '/workouts/badminton',
    tagline: 'Court footwork, smash power, serve precision & rally endurance.',
  },
  {
    id: 'tennis',
    name: 'Tennis',
    category: 'Racket Sports',
    endpoint: '/workouts/tennis',
    tagline: 'Serve & return mechanics, baseline consistency, net volleys & match toughness.',
  },
  {
    id: 'cycling',
    name: 'Cycling',
    category: 'Endurance Sports',
    endpoint: '/workouts/cycling',
    tagline: 'Road, track, MTB, cyclocross, BMX, gravel, trials & para-cycling.',
  },
  {
    id: 'swimming',
    name: 'Swimming',
    category: 'Aquatic Sports',
    endpoint: '/workouts/swimming',
    tagline: 'Sprint/distance freestyle, backstroke, breaststroke, butterfly, IM & open water.',
  },
  {
    id: 'long-jump',
    name: 'Long Jump',
    category: 'Track & Field',
    endpoint: '/workouts/long-jump',
    tagline: 'Approach run speed, explosive takeoff, flight mechanics & conditioning.',
  },
  {
    id: 'shot-put',
    name: 'Shot Put',
    category: 'Track & Field',
    endpoint: '/workouts/shot-put',
    tagline: 'Delivery technique, rotational strength, endurance & competition focus.',
  },
];

export const GYM_GOAL_LABELS = {
  weightLoss: 'Fat Loss & Conditioning',
  muscleBuilding: 'Muscle Building',
  weightGain: 'Weight Gain & Mass',
  strengthTraining: 'Strength & Power',
  generalFitness: 'General Fitness',
};

export function parseGymWorkouts(gymResponse) {
  if (!gymResponse?.goals) return [];
  const items = [];
  for (const [goalKey, goalObj] of Object.entries(gymResponse.goals)) {
    const goalTitle = goalObj?.title || GYM_GOAL_LABELS[goalKey] || goalKey;
    const levels = goalObj?.levels || {};
    for (const [levelKey, levelObj] of Object.entries(levels)) {
      const levelName = levelObj?.name || levelKey;
      const schedule = levelObj?.schedule || {};
      for (const [day, dayObj] of Object.entries(schedule)) {
        const focus = dayObj?.focus || 'Training';
        const drills = Array.isArray(dayObj?.drills) ? dayObj.drills : [];
        drills.forEach((rawDrill, index) => {
          const codeMatch = rawDrill.match(/\[([A-Z0-9-]+)\]/);
          const colonIdx = rawDrill.indexOf(':');
          const rawName = (colonIdx >= 0 ? rawDrill.slice(0, colonIdx) : rawDrill)
            .replace(/\s*\[[A-Z0-9-]+\]/g, '')
            .trim();
          const rawDetail = colonIdx >= 0 ? rawDrill.slice(colonIdx + 1).trim() : '';
          const formattedDetail = rawDetail
            ? rawDetail
                .replace(/(\d+)\s*x\s*([0-9-]+|Max)/gi, '$1 sets × $2 reps')
                .replace(/^([a-z])/, (_, c) => c.toUpperCase())
            : '';
          const detailText = formattedDetail;
          const isRest = focus.toLowerCase().includes('rest') || focus.toLowerCase().includes('recovery');
          items.push({
            id: `gym-${goalKey}-${levelKey}-${day}-${index}`,
            code: codeMatch ? codeMatch[1] : null,
            name: rawName,
            rawText: rawDrill,
            instructions: detailText || `${focus} routine scheduled for ${day}.`,
            prescriptionText: detailText,
            goalKey,
            goalTitle,
            level: levelKey.charAt(0).toUpperCase() + levelKey.slice(1),
            levelTitle: levelName,
            day,
            focus,
            category: isRest ? 'Recovery & Mobility' : 'Gym Workouts',
            trainingCategory: 'Gym Workouts',
            type: 'workout',
          });
        });
      }
    }
  }
  return items;
}

export function parseYogaAsanas(yogaResponse) {
  if (!yogaResponse?.subCategories) return [];
  const items = [];
  for (const [subKey, catObj] of Object.entries(yogaResponse.subCategories)) {
    const level = subKey.toLowerCase().includes('beginner')
      ? 'Beginner'
      : subKey.toLowerCase().includes('intermediate')
        ? 'Intermediate'
        : 'Advanced';
    const drills = Array.isArray(catObj?.drills) ? catObj.drills : [];
    drills.forEach((raw, idx) => {
      const cleaned = String(raw || '').replace(/🧘‍♂️/g, '').trim();
      const titleMatch = cleaned.match(/\*\*(\d+)\.\s*([^*]+)\*\*/);
      const number = titleMatch ? Number(titleMatch[1]) : idx + 1;
      const fullTitle = titleMatch ? titleMatch[2].trim() : `Asana ${idx + 1}`;
      const parenMatch = fullTitle.match(/^([^(]+)\(([^)]+)\)$/);
      const sanskritName = parenMatch ? parenMatch[1].trim() : fullTitle;
      const englishMatch = cleaned.match(/English:\s*([^.]+)\./i);
      const englishName = englishMatch
        ? englishMatch[1].trim()
        : (parenMatch ? parenMatch[2].trim() : fullTitle);
      const descMatch = cleaned.match(/Description:\s*(.+?)(?=Benefits:|$)/i);
      const benefitsMatch = cleaned.match(/Benefits:\s*(.+)$/i);
      const description = descMatch ? descMatch[1].trim() : cleaned;
      const benefits = benefitsMatch ? benefitsMatch[1].trim() : '';

      items.push({
        id: `yoga-${number}-${subKey}`,
        number,
        name: englishName === sanskritName ? sanskritName : `${sanskritName} (${englishName})`,
        sanskritName,
        englishName,
        level,
        subCategoryKey: subKey,
        categoryName: catObj?.name || level,
        anatomicalFocus: catObj?.anatomicalFocus || '',
        description,
        benefits,
        category: 'Yoga',
        trainingCategory: 'Yoga',
        type: 'yoga',
      });
    });
  }
  return items;
}

export function normalizeSportPayload(sportId, data) {
  if (!data) return { framework: null, roles: [] };
  if (Array.isArray(data)) {
    return { framework: null, roles: data };
  }
  return {
    framework: data.framework || null,
    roles: Array.isArray(data.roles) ? data.roles : [],
  };
}

export const workoutsService = {
  async getAthletics() {
    const res = await API.get('/workouts/athletics');
    return Array.isArray(res.data) ? res.data : [];
  },

  async getSportCatalog(sportId) {
    const res = await API.get(`/workouts/${encodeURIComponent(sportId)}`);
    return normalizeSportPayload(sportId, res.data);
  },

  async getSportDiscipline(sportId, disciplineId) {
    const res = await API.get(
      `/workouts/${encodeURIComponent(sportId)}/${encodeURIComponent(disciplineId)}`
    );
    return res.data;
  },

  async getSportExercises(sportId, disciplineId) {
    const res = await API.get(
      `/workouts/${encodeURIComponent(sportId)}/${encodeURIComponent(disciplineId)}/exercises`
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async getSportTimetable(sportId, disciplineId) {
    const res = await API.get(
      `/workouts/${encodeURIComponent(sportId)}/${encodeURIComponent(disciplineId)}/timetable`
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async getGymWorkouts() {
    const res = await API.get('/workouts/gym');
    return res.data;
  },

  async getYogaLibrary() {
    const res = await API.get('/workouts/yoga');
    return res.data;
  },

  async getNutrition() {
    const res = await API.get('/nutrition');
    return res.data?.nutrition || [];
  },
};
