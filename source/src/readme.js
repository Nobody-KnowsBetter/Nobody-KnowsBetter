// The README: the machine, the seven close-ups, and the same information as plain text.
const HOME = 'https://nobody-knowsbetter.github.io', GH = 'https://github.com/Nobody-KnowsBetter', DEV = 'https://dev.to/himank_kaushik_0753a0366e';
const TILES = [
  ['engageiq', 62, 'https://github.com/newton-school-ai/engageiq-ai_1', '1. Camera: EngageIQ notices when your attention drifts in class. A face made of 468 points looks away, the score falls, a nudge appears, and it looks back.'],
  ['hauntshell', 38, `${GH}/haunt-shell`, '2. Screen: HauntShell, a ghost that comments on your commands. It answers git reset --hard with: The ghosts of deleted commits wait in the shadows.'],
  ['codesage', 38, `${GH}/code-sage`, '3. Keyboard: CodeSage reviews code on your own laptop. Eight keys spell its name and print a review that scores 5 out of 10.'],
  ['docguard', 62, `${GH}/ooli`, '4. Processor: DocGuard finds the sentences your change made wrong. A timeout goes from 30 to 90, and two sentences that still say 30 are caught and fixed.'],
  ['infrabay', 62, 'https://infrabay.vercel.app', '5. Graphics: InfraBay, everything you need to build a house. A house goes up in five stages, from foundations to handover.'],
  ['accord', 38, 'https://github.com/accordproject/apap/pull/519', '6. Memory: Accord Project. One zero byte made the server answer 500. My fix, in review, answers 400.'],
  ['worldquant', 100, `${HOME}/#so-far`, '7. Antenna: WorldQuant BRAIN. I look for trading signals in noise. The word signal is hidden in static and only shows while it moves.'],
];
// Below 1012 px GitHub leaves about 480 px for this page: two phone tiles in a row fit that better.
const side = name => TILES.findIndex(t => t[0] === name) % 2 ? 'r' : 'l';
const tile = ([name, width, link, alt]) => `<a href="${link}"><picture><source media="(max-width: 767px)" srcset="./assets/${name}-phone.svg" width="100%">${width === 100 ? '' : `<source media="(max-width: 1011px)" srcset="./assets/${name}-phone.svg#${side(name)}" width="50%">`}<img src="./assets/${name}.svg" width="${width}%" align="top" alt="${alt}"></picture></a>`;

export const readme = ({ model }) => `<!-- Built by ./source, so change the text in source/src/readme.js. GitHub blocks scripts here: Motion's springs are saved inside the pictures as keyframes. -->

<a href="${HOME}"><picture><source media="(max-width: 767px)" srcset="./assets/machine-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="./assets/machine-dark.svg"><img src="./assets/machine-light.svg" width="100%" alt="Himank Kaushik. A laptop comes apart in mid-air, types its owner's name, and points out seven parts. Each part is a project."></picture></a>

**Full-stack developer in Delhi.** I build developer tools that run on your own machine. This is that machine, taken apart: seven parts, seven things I build or work on. Click a close-up to open it.

<p align="center">${TILES.map(tile).join('')}</p>

| Part | What it is |
| :-- | :-- |
| 1.\&nbsp;Camera | **[EngageIQ](https://github.com/newton-school-ai/engageiq-ai_1)** watches you through your webcam during a lecture and works out which of five states you are in, without sending any video. Built by a team of five. I wrote the webcam pipeline, gaze and yawn detection, sign-in and the database schema. [My nine merged pull requests](https://github.com/newton-school-ai/engageiq-ai_1/pulls?q=is%3Apr+is%3Amerged+author%3ANobody-KnowsBetter) |
| 2.\&nbsp;Screen | **[HauntShell](${GH}/haunt-shell)** runs your command, then a ghost comments on it. Gemma writes the lines, and with no model installed it still answers offline. [How I built it](${DEV}/i-built-a-haunted-terminal-possessed-by-an-open-weight-ai-and-it-works-100-offline-3m98) |
| 3.\&nbsp;Keyboard | **[CodeSage](${GH}/code-sage)** reviews code from the command line with a model on your own machine. The printout above is its sample review. [How I built it](${DEV}/i-built-a-local-ai-code-reviewer-that-never-sends-your-code-to-the-cloud-5ejm) |
| 4.\&nbsp;Processor | **[DocGuard](${GH}/ooli)** reads a pull request, finds the sentences in your docs that it just made wrong, and suggests the fix. It runs inside your own GitHub Actions with a local Qwen model, so there is no API key. Built by a team of four. [Try it](https://docguard-org.vercel.app) |
| 5.\&nbsp;Graphics | **[InfraBay](${GH}/infrabay)** is a marketplace for building a house: hire workers by rating, buy materials, rent machines, and follow the job from foundations to handover. Made with React and Motion, on sample data. [Open it](https://infrabay.vercel.app) |
| 6.\&nbsp;Memory | **[Accord Project](https://github.com/accordproject)**, open source. One NUL character in a filter made the server answer 500 and print its SQL ([issue](https://github.com/accordproject/apap/issues/518)). My [pull request](https://github.com/accordproject/apap/pull/519) makes it answer 400. [Another](https://github.com/accordproject/template-playground/pull/1295) stops the formatter deleting every comment in a model. Both are in review. |
| 7.\&nbsp;Antenna | **WorldQuant BRAIN.** I have been a research consultant there since November 2026, looking for trading signals in noise. |

For a project, a job or just to talk, find me on [LinkedIn](https://www.linkedin.com/in/himank-kaushik-015011324/) or [open an issue](${GH}/Nobody-KnowsBetter/issues/new). There is more on [my portfolio](${HOME}), and I write about how these are built on [DEV](${DEV}).

<details>
<summary><b>Turn the machine yourself</b> (a 3D model you can drag)</summary>

\`\`\`stl
${model}
\`\`\`

</details>
`;
