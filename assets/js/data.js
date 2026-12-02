/* GYMX demo data. Photos: Unsplash by id. Prices in USD. */
window.GX = {
  programs: [
    {id: 'bb', t: 'Body Building', s: 'Build muscle. Get stronger.', img: '1583454110551-21f2fa2afe61'},
    {id: 'yoga', t: 'Yoga Fitness', s: 'Balance your mind and body.', img: '1544367567-0f2fcb009e0b'},
    {id: 'cross', t: 'Cross Training', s: 'Push your limits.', img: '1517963879433-6ad2b056d712'},
  ],
  coaches: [
    {id: 'alex', n: 'Alex Carter', r: 'Body Building Coach', img: '1567013127542-490d757e51fc', y: 9, cert: 'NASM-CPT · IFBB Pro'},
    {id: 'emily', n: 'Emily Ross', r: 'Fitness & HIIT Coach', img: '1594381898411-846e7d193883', y: 6, cert: 'ACE · Precision Nutrition'},
    {id: 'jason', n: 'Jason Lee', r: 'CrossFit Coach', img: '1581009146145-b5ef050c2e1e', y: 8, cert: 'CrossFit L3 · USAW'},
    {id: 'sophia', n: 'Sophia Martin', r: 'Yoga Coach', img: '1518611012118-696072aa579a', y: 7, cert: 'RYT-500 · Mobility Spec.'},
  ],
  /* class id, name, coach, minutes, level, intensity 1-3, color, image */
  classes: [
    {id: 'hiit', n: 'HIIT Burn', c: 'emily', m: 45, lvl: 'All levels', kcal: 600, img: '1571019613454-1cb2f99b2d8b'},
    {id: 'power', n: 'Power Lifting', c: 'alex', m: 60, lvl: 'Intermediate', kcal: 450, img: '1534438327276-14e5300c3a48'},
    {id: 'wod', n: 'CrossFit WOD', c: 'jason', m: 60, lvl: 'Advanced', kcal: 750, img: '1517963879433-6ad2b056d712'},
    {id: 'flow', n: 'Vinyasa Flow', c: 'sophia', m: 50, lvl: 'All levels', kcal: 280, img: '1544367567-0f2fcb009e0b'},
    {id: 'box', n: 'Boxing Conditioning', c: 'jason', m: 45, lvl: 'Beginner', kcal: 650, img: '1549060279-7e168fcee0c2'},
    {id: 'core', n: 'Core & Mobility', c: 'sophia', m: 30, lvl: 'All levels', kcal: 200, img: '1518611012118-696072aa579a'},
  ],
  /* weekly timetable: [dayIndex 0=Mon, 'HH:MM', classId, capacity] */
  slots: [
    [0, '06:30', 'hiit', 20], [0, '12:15', 'core', 16], [0, '18:00', 'power', 12], [0, '19:30', 'flow', 20],
    [1, '07:00', 'wod', 14], [1, '12:15', 'box', 18], [1, '18:30', 'hiit', 20], [1, '20:00', 'flow', 20],
    [2, '06:30', 'hiit', 20], [2, '17:30', 'power', 12], [2, '19:00', 'wod', 14],
    [3, '07:00', 'flow', 20], [3, '12:15', 'hiit', 20], [3, '18:00', 'box', 18], [3, '19:30', 'core', 16],
    [4, '06:30', 'wod', 14], [4, '17:30', 'hiit', 20], [4, '19:00', 'power', 12],
    [5, '09:00', 'wod', 14], [5, '10:30', 'flow', 20], [5, '12:00', 'box', 18],
    [6, '10:00', 'flow', 20], [6, '11:30', 'core', 16],
  ],
  plans: [
    {id: 'std', n: 'Standard', s: 'For a healthier you', m: 49, f: ['24/7 gym access', 'Basic training plan', 'Locker room & showers', 'Community support']},
    {id: 'adv', n: 'Advanced', s: 'For serious results', m: 89, pop: 1, f: ['Everything in Standard', 'Personal training (1×/week)', 'Custom diet plan', 'Unlimited group classes', 'Progress tracking app']},
    {id: 'pre', n: 'Premium', s: 'The complete experience', m: 149, f: ['Everything in Advanced', 'Personal training (3×/week)', 'InBody scan every month', 'Recovery zone & sauna', 'Priority support']},
  ],
  /* exercise library: id, name, muscle, equipment, level, sets×reps, image, steps */
  exercises: [
    ['squat', 'Barbell Back Squat', 'legs', 'Barbell', 'Intermediate', '4 × 8', '1574680178050-55c6a6a96e0a', ['Bar on upper traps, feet shoulder-width.', 'Brace core, sit hips back and down.', 'Go to parallel or below, knees track toes.', 'Drive up through mid-foot.']],
    ['deadlift', 'Conventional Deadlift', 'back', 'Barbell', 'Advanced', '5 × 5', '1517963628607-235ccdd5476c', ['Bar over mid-foot, hip-width stance.', 'Grip just outside legs, flat back.', 'Push the floor away, bar stays close.', 'Lock out hips, lower under control.']],
    ['bench', 'Bench Press', 'chest', 'Barbell', 'Intermediate', '4 × 8', '1534368959876-26bf04f2c947', ['Eyes under the bar, shoulder blades pinched.', 'Lower to mid-chest with elbows ~45°.', 'Press up and slightly back.', 'Keep feet planted and glutes on the bench.']],
    ['pullup', 'Pull-Up', 'back', 'Bodyweight', 'Intermediate', '4 × max', '1598266663439-2056e6900339', ['Hang with an overhand grip.', 'Pull elbows down to your ribs.', 'Chin clears the bar.', 'Lower slowly to a full hang.']],
    ['press', 'Dumbbell Shoulder Press', 'shoulders', 'Dumbbells', 'Beginner', '3 × 10', '1581009146145-b5ef050c2e1e', ['Sit tall, dumbbells at shoulder height.', 'Press overhead without arching.', 'Pause at the top.', 'Lower to ear level.']],
    ['curl', 'Dumbbell Curl', 'arms', 'Dumbbells', 'Beginner', '3 × 12', '1605296867304-46d5465a13f1', ['Stand tall, palms forward.', 'Curl without swinging the elbows.', 'Squeeze at the top.', 'Lower in 2–3 seconds.']],
    ['lunge', 'Walking Lunge', 'legs', 'Dumbbells', 'Beginner', '3 × 12/leg', '1434608519344-49d77a699e1d', ['Step forward, drop the back knee.', 'Front knee over the ankle.', 'Push through the front heel.', 'Alternate legs as you walk.']],
    ['plank', 'Plank', 'core', 'Bodyweight', 'Beginner', '3 × 45s', '1566241142559-40e1dab266c6', ['Forearms under shoulders.', 'Straight line head to heels.', 'Squeeze glutes and brace abs.', 'Breathe steadily.']],
    ['rope', 'Battle Ropes', 'cardio', 'Ropes', 'Intermediate', '6 × 30s', '1599058917212-d750089bc07e', ['Athletic stance, slight squat.', 'Alternate arms in fast waves.', 'Keep core tight, back flat.', 'Rest 30s between rounds.']],
    ['kb', 'Kettlebell Swing', 'cardio', 'Kettlebell', 'Intermediate', '4 × 15', '1517838277536-f5f99be501cd', ['Hinge at the hips, bell between legs.', 'Snap hips forward to swing.', 'Arms are just hooks.', 'Bell floats to chest height.']],
    ['pushup', 'Push-Up', 'chest', 'Bodyweight', 'Beginner', '3 × 15', '1571019614242-c5c5dee9f50b', ['Hands slightly wider than shoulders.', 'Body in one straight line.', 'Lower chest to just above the floor.', 'Press back up fully.']],
    ['row', 'Dumbbell Row', 'back', 'Dumbbells', 'Beginner', '3 × 10/arm', '1583454110551-21f2fa2afe61', ['Knee and hand on the bench.', 'Pull the dumbbell to your hip.', 'Squeeze the shoulder blade.', 'Lower with control.']],
  ],
  muscles: [['all', 'All'], ['chest', 'Chest'], ['back', 'Back'], ['legs', 'Legs'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['core', 'Core'], ['cardio', 'Cardio']],
  /* shop: id, name, cat, price, old, img, rating */
  products: [
    ['mat', 'Premium Yoga Mat 6mm', 'Gear', 21, 0, '1601925260368-ae2f83cf8b7f', 4.8],
    ['wraps', 'Wrist Wraps 18"', 'Gear', 6, 9, '1583454122781-8cf8f5af9d2b', 4.6],
    ['bag', 'GYMX Duffel Bag', 'Apparel', 34, 0, '1553062407-98eeb64c6a62', 4.7],
    ['shaker', 'Protein Shaker 700ml', 'Gear', 10, 0, '1593095948071-474c5cc2989d', 4.5],
    ['db', 'Hex Dumbbells Pair 10kg', 'Equipment', 49, 59, '1638536532686-d610adfc8e5c', 4.9],
    ['bands', 'Resistance Bands Set (5)', 'Equipment', 18, 0, '1598289431512-b97b0917affc', 4.6],
    ['rope', 'Speed Jump Rope', 'Gear', 12, 15, '1597347343908-2937e7dcc560', 4.4],
    ['whey', 'Whey Protein 2lb · Chocolate', 'Nutrition', 39, 45, '1593095948071-474c5cc2989d', 4.7],
  ],
  reviews: [
    ['GYMX changed my life. The coaches are amazing and the community is so supportive.', 'Daniel K.', 'Member since 2023'],
    ['Best gym in town. Clean, professional and a great atmosphere every single day.', 'Sarah M.', 'Yoga member'],
    ['Booking classes on the site takes ten seconds. Never felt stronger.', 'Mike T.', 'CrossFit member'],
    ['Lost 14kg in 6 months with Alex and the custom diet plan.', 'Omar H.', 'Advanced plan'],
  ],
};
