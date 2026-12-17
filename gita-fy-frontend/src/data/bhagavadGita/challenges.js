const versePool = ['BG-2-48', 'BG-2-40', 'BG-2-70', 'BG-5-10', 'BG-12-14', 'BG-13-8', 'BG-6-29'];

function makeChallenge(id, title, focus, actions, questions) {
  return {
    id,
    title,
    focus,
    days: actions.map((action, index) => ({
      day: index + 1,
      action,
      reflectionQuestion: questions[index],
      verseId: versePool[(index + id.length) % versePool.length],
    })),
  };
}

export const challenges = [
  makeChallenge(
    'mindful-action',
    'Seven days of mindful action',
    'Bring care to one ordinary task each day, without making the result your only measure.',
    ['Choose one task and set a clear intention.', 'Work on one step without multitasking.', 'Offer practical help to someone.', 'Finish a small responsibility you have postponed.', 'Notice effort without ranking the outcome.', 'Take a short pause before your next task.', 'Review one action you want to continue.'],
    ['What matters about this task?', 'What helped me focus?', 'What did I notice while helping?', 'What made beginning easier?', 'How did I respond to the result?', 'What changed after the pause?', 'Which practice felt sustainable?'],
  ),
  makeChallenge(
    'gratitude',
    'Seven days of gratitude',
    'Notice specific people, moments and resources without denying what is difficult.',
    ['Write one specific thing you appreciate.', 'Thank someone for a concrete act.', 'Notice one helpful thing your body did.', 'Name a small moment of ease.', 'Recognize effort you usually overlook.', 'Share appreciation with someone safe.', 'Review what you noticed this week.'],
    ['What detail made this meaningful?', 'How did expressing thanks feel?', 'What did I take for granted?', 'What brought a little ease?', 'What effort deserves recognition?', 'What response did I notice?', 'What do I want to keep noticing?'],
  ),
  makeChallenge(
    'self-discipline',
    'Seven days of gentle self-discipline',
    'Build a small, realistic routine and practice returning after interruptions.',
    ['Choose a habit that takes five minutes.', 'Attach it to a daily cue.', 'Prepare the space or materials.', 'Do the smallest version of the habit.', 'Restart gently if you missed a day.', 'Repeat and notice friction.', 'Adjust the routine to fit real life.'],
    ['Why did I choose this habit?', 'Did the cue help me remember?', 'What obstacle did preparation remove?', 'How did the small version feel?', 'What helped me restart?', 'What made this easier or harder?', 'What is a realistic next week?'],
  ),
  makeChallenge(
    'digital-boundaries',
    'Seven days of digital boundaries',
    'Use technology with more intention while keeping essential communication available.',
    ['Notice when you reach for your phone.', 'Silence one nonessential notification.', 'Take one 20-minute screen-free block.', 'Keep your phone away during one meal.', 'Unfollow or mute one comparison trigger.', 'Choose a planned time to check updates.', 'Keep the change that improved your attention.'],
    ['What was I looking for?', 'Did the alert need immediate attention?', 'What did I notice away from the screen?', 'What was different at the meal?', 'How did the feed affect my mood?', 'Did planned checking feel useful?', 'Which boundary is practical to keep?'],
  ),
  makeChallenge(
    'mindful-response',
    'Seven days of mindful responses',
    'Practice a small pause, listening and a clear response in ordinary interactions.',
    ['Take one breath before replying to a message.', 'Ask a clarifying question in a conversation.', 'Listen without interrupting for one minute.', 'Name a feeling before making a request.', 'Take a respectful pause if tension rises.', 'Acknowledge one thing you heard accurately.', 'Reflect on one response that matched your values.'],
    ['What changed after the breath?', 'What assumption did I check?', 'What was difficult about listening?', 'What did naming the feeling clarify?', 'Did the pause support safety or clarity?', 'How did the other person respond?', 'What would I like to practice again?'],
  ),
  makeChallenge(
    'daily-reflection',
    'Seven days of daily reflection',
    'Spend a few minutes noticing action, attention and one possible next step.',
    ['Write one sentence about today.', 'Note one choice you made with care.', 'Name one thing you are still learning.', 'Write down a worry and one fact.', 'Notice a moment of connection.', 'Choose one small action for tomorrow.', 'Review the week with kindness.'],
    ['What stood out today?', 'What value guided that choice?', 'What question remains open?', 'What is known versus imagined?', 'What helped me feel connected?', 'What is the smallest next step?', 'What do I want to remember?'],
  ),
];

export const challengeById = new Map(challenges.map((challenge) => [challenge.id, challenge]));
