import type { CaseContent, CaseFrame } from './case-study'

/**
 * SportzFirst case study content. Frames come from the finished reels.
 * Reel 01's (sportzfirst-reel-02.mp4) booking screens show a person's contact details: keep those frames out.
 */
const frame = (name: string, label: string, note?: string): CaseFrame => ({
  src: `/media/work/sportzfirst/frames/${name}.jpg`,
  label,
  note,
})

export const SPORTZFIRST_CASE: CaseContent = {
  clientNote: 'Sports booking app',
  filmLines: ['Turn every game into rewards', 'Don’t just play. Earn while you play.'],
  runtime: '00:25',
  stats: [
    { value: '02', label: 'Reels delivered', note: 'made for the feed' },
    { value: '00:25', label: 'Total runtime', note: '9:16' },
    { value: '04', label: 'Sports', note: 'football, cricket, tennis, padel' },
    { value: '01', label: 'City named', note: 'Ahmedabad' },
    { value: '01', label: 'Reward', note: 'Fitcoinz' },
    { value: '02', label: 'Calls to action', note: 'download now' },
  ],
  table: {
    label: 'End lines',
    count: '02',
    rows: [
      { title: 'Turn every game into rewards', sub: 'Reel 01', kind: 'End card' },
      { title: 'Level up your game', sub: 'Reel 02', kind: 'End card' },
    ],
  },
  processIntro:
    'Each reel had about a second to stop a thumb and twelve more to explain an app. So each one opens on its biggest picture.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The product, the ask, the challenge',
      facts: [
        { label: 'The product', text: 'SportzFirst, an app for finding and booking places to play, with Fitcoinz to win on bookings.' },
        { label: 'The ask', text: 'Create thumb-stopping social reels for a sports platform.' },
        { label: 'The challenge', text: 'A hook, the app, the reward and a download line, all inside thirteen seconds.' },
        { label: 'Deliverables', text: '2 vertical reels, 9:16.' },
      ],
    },
    {
      id: 'reel-01',
      n: '02',
      title: 'Reel 01',
      note: 'From space to the pitch',
      text: 'Fall from orbit to a floodlit ground in Ahmedabad, and start playing.',
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:01', title: 'Orbit', text: 'India from space, then down through cloud.', tag: 'Hook' },
          { time: '00:02–00:03', title: 'Ahmedabad', text: 'A floodlit pitch from above, with the city’s name on it.', tag: 'Aerial' },
          { time: '00:03–00:06', title: 'It’s time to play, compete', text: 'Football through the player’s eyes, cricket in the nets, a match on court.', tag: 'Type on the turf' },
          { time: '00:06–00:09', title: 'The booking', text: 'A court is paid for in the app and coins fall out: win Fitcoinz.', tag: 'App' },
          { time: '00:09–00:12', title: 'The kick', text: 'A boot meets the ball. Turn every game into rewards.', tag: 'End card' },
        ],
      },
      groups: [
        {
          frames: [
            frame('earth', 'Orbit'),
            frame('ahmedabad', 'Ahmedabad'),
            frame('football', 'It’s time'),
            frame('cricket', 'To play'),
            frame('padel', 'Compete'),
            frame('rewards', 'The end card'),
          ],
        },
      ],
    },
    {
      id: 'reel-02',
      n: '03',
      title: 'Reel 02',
      note: 'The ball fills the screen',
      text: 'A serve seen from above, and a ball that comes straight at you.',
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:02', title: 'The serve', text: 'Don’t just play. The ball grows until it fills the frame: earn while you play.', tag: 'Hook' },
          { time: '00:02–00:03', title: 'The app', text: 'Venues near you, ready to book.', tag: 'App' },
          { time: '00:03–00:06', title: 'The player', text: 'Eyes up, then a padel backhand.', tag: 'Character' },
          { time: '00:06–00:08', title: 'The penalty', text: 'Giant coins hang in the air: win Fitcoinz on every booking.', tag: 'Reward' },
          { time: '00:08–00:10', title: 'The centre spot', text: 'Play more, earn more, as coins roll in.', tag: 'Aerial' },
          { time: '00:10–00:13', title: 'The download', text: 'Level up your game.', tag: 'End card' },
        ],
      },
      groups: [
        {
          frames: [
            frame('serve', 'The serve'),
            frame('earn', 'Earn while you play'),
            frame('app', 'The app'),
            frame('swing', 'The backhand'),
            frame('penalty', 'The penalty'),
            frame('level-up', 'The end card'),
          ],
        },
      ],
    },
    {
      id: 'hooks',
      n: '04',
      title: 'The Hooks',
      note: '2 openings',
      text: 'One starts as far away as possible. The other ends as close as possible.',
      groups: [
        {
          frames: [
            frame('earth', 'Far', 'The whole country in frame.'),
            frame('clouds', 'Falling', 'Straight down through cloud.'),
            frame('ahmedabad', 'Landed', 'One pitch, at night.'),
            frame('serve', 'Small', 'The ball leaves the hand.'),
            frame('ball-close', 'Closer', 'It covers the player.'),
            frame('earn', 'Close', 'It covers everything.'),
          ],
        },
      ],
    },
    {
      id: 'type',
      n: '05',
      title: 'Type in the World',
      note: 'Painted on turf and court',
      text: 'The words lie on the ground and bend with it, so you read them without leaving the shot.',
      groups: [
        {
          frames: [
            frame('ahmedabad', 'Over the pitch'),
            frame('football', 'Standing on the grass'),
            frame('cricket', 'Along the crease'),
            frame('padel', 'In front of the court'),
            frame('serve', 'Along the baseline'),
            frame('play-more', 'Around the centre circle'),
          ],
        },
      ],
    },
    {
      id: 'delivery',
      n: '06',
      title: 'Generation & Delivery',
      note: 'Scene generation · app screens · 2 reels',
      facts: [
        { label: 'Scene generation', text: 'The aerials, the players and the sports worlds.' },
        { label: 'Post-production', text: 'App screens, coins, type in the scene, end cards and a rhythm-led edit.' },
        { label: 'Delivery', text: 'Two 9:16 reels, 13 seconds each.' },
      ],
    },
  ],
}
