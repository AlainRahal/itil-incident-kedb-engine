import { classifyIncidentPriority, matchKnownError, generateStakeholderUpdate } from './itil.js';

const [, , cmd, ...args] = process.argv;

if (cmd === 'priority') {
  const [impact = 'medium', urgency = 'medium'] = args;
  console.log(JSON.stringify(classifyIncidentPriority({ impact, urgency }), null, 2));
} else if (cmd === 'match') {
  const symptom = args.join(' ');
  console.log(JSON.stringify(matchKnownError(symptom), null, 2));
} else if (cmd === 'brief') {
  const symptom = args.join(' ');
  const res = generateStakeholderUpdate({ title: 'Field Service Check', impact: 'high', urgency: 'medium', symptom });
  console.log(res.plainUpdate);
} else {
  console.log('Usage:\n  node src/cli.js priority <low|medium|high> <low|medium|high>\n  node src/cli.js match "<symptom text>"\n  node src/cli.js brief "<symptom text>"');
}
