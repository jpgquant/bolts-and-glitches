# Bolts & Glitches vision

One page, plain words. Juan approved it on 23 Dec 2026. Change it only with his approval, and date each change.

## Problem

The factory has built one product, a Mac app. One product does not prove the process can be repeated. This game tests it on a different kind of software. It does not solve an everyday problem for Juan, and he chose it knowing that.

## Audience

Juan, on his iPhone and his Mac, for a few minutes at a time. Anyone he sends the link to can also play. The game is not advertised.

## The game

The player steers the robot through one maze and collects every bolt. Four glitches chase it, each in its own way. A battery lets the robot turn on the glitches for a few seconds. Clearing the maze starts the next level, which is faster. The game ends when three lives are gone. The name, characters, maze and sounds are our own and copy no existing game.

## Success

The game is done when every box is ticked, shown by a test or by Juan playing it.

- [ ] It opens from a web address in Safari on the iPhone and in Safari and Chrome on the Mac, with nothing to install and no sign-in.
- [ ] Swipes steer the robot on the iPhone and arrow keys steer it on the Mac. It never passes through a wall.
- [ ] Every bolt can be reached, and collecting the last one starts a faster level, up to a top speed.
- [ ] A glitch that catches the robot costs one life. After three lost lives the game shows the score and offers a new game.
- [ ] After a battery, the robot can catch glitches for points for a few seconds.
- [ ] Pause and mute work, and the game pauses itself when the player leaves the page.
- [ ] The best score is still there after closing the page and reopening it the next day on the same device.
- [ ] The computer plays 1,000 full games without a crash or a stuck game.
- [ ] It runs at 50 frames a second or more on Juan's iPhone, with Low Power Mode off, so movement looks smooth.
- [ ] Juan plays one full game on each device, from start to game over.

### The factory test (D-026)

1. A GitHub release exists, and Juan closes its `Release acceptance` issue himself.
2. 7 calendar days or fewer (Auckland dates) from the first stage issue to that release. Days away count.
3. Juan steps in at most twice, and never to fix something the factory got wrong. Each step-in gets a `Step-in:` issue (D-035).
4. Time and extra spend are recorded. The target for extra spend is $0.

## Out of scope

- Shared score lists, accounts, player names and playing against others.
- More mazes, a maze editor, or a choice of characters.
- An App Store app, and testing on Android phones or iPads.
- Ads, payments, visitor tracking, or collecting any data about players.
- Promotion, or a page about the game on another website.

## Accepted limits

- Safari deletes a site's saved data after seven days of Safari use without a visit, so a best score can be lost.
- Best scores stay on each device; the iPhone and the Mac do not share them.
- "Fun" is not tested: speed and difficulty get one round of tuning after Juan's test.
- If time runs short, sound is dropped first. The date does not move.
