const ALLOWED_GENDERS = new Set(['male', 'female', 'other', 'prefer_not_to_say']);

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extra: 1.9
};

function classifyBmi(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

function computeBodyMetrics(details = {}) {
  const { age, heightCm, weightKg, gender, activityLevel } = details;
  if (!heightCm || !weightKg) {
    return { bmi: null, bmiCategory: null, bmr: null, dailyCalories: null };
  }

  const heightMeters = heightCm / 100;
  const bmi = Math.round((weightKg / (heightMeters * heightMeters)) * 10) / 10;
  const bmiCategory = classifyBmi(bmi);

  if (!age || !gender || !activityLevel) {
    return { bmi, bmiCategory, bmr: null, dailyCalories: null };
  }

  // Mifflin-St Jeor equation; non-binary/unspecified genders use the midpoint offset (-78).
  const genderOffset = gender === 'male' ? 5 : gender === 'female' ? -161 : -78;
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + genderOffset);
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  const dailyCalories = multiplier ? Math.round(bmr * multiplier) : null;

  return {
    bmi,
    bmiCategory,
    bmr,
    dailyCalories,
    estimateNote: gender === 'male' || gender === 'female'
      ? null
      : 'BMR and daily calories use a midpoint formula estimate.'
  };
}

module.exports = {
  ALLOWED_GENDERS,
  ACTIVITY_MULTIPLIERS,
  classifyBmi,
  computeBodyMetrics
};
