# Agent Instructions: Horror Site Template

You are adapting this repository into an original browser horror game disguised as a user-specified ordinary website. Follow this document exactly unless the user overrides it.

## Input the user will provide

Usually:

```text
Use https://github.com/LaplaceYoung/job-horror/tree/main/template and make a horror game based on <ordinary website URL>.
```

The user may also specify a theme, city, monster, victim, ending, deployment target, or visual references.

## Non-negotiable safety and IP rules

1. Do not copy the target site's logo, trademark, images, proprietary CSS/JS, or large text verbatim.
2. Recreate the *structure, density, spacing, and interaction patterns* with original branding and copy.
3. Do not use real phone numbers, real funeral homes, real hospitals, real companies, real addresses, or real people's photos.
4. Use fictional but plausible local contact details. If a phone number is needed, use obviously fictional or non-routable patterns in-fiction, while keeping the UI realistic.
5. Do not implement actual payment, credential capture, or deceptive data collection. Login/payment forms must be fake and local-only.
6. This is a fictional horror game. Do not add real harassment, doxxing, threats, or contact with real people.

## Required outcome

A deployable static site with:

- high-trust ordinary website shell
- one cursed object (job, listing, appointment, item, order, etc.)
- five-stage progression `lv0` through `lv5`
- persistent `localStorage` state
- hash routing
- interactive clues
- fake live-chat persona
- procedural audio
- full-site corruption
- 2D flashlight pseudo-VR finale
- jumpscare
- narrative ending contract/document
- `?from=<name>` chain-sharing mechanic
- public deployment if requested

## Workflow

### 1. Analyze the target ordinary site

Open the target URL in a browser. Capture and inspect:

- first viewport layout and visual hierarchy
- header height, width, colors, typography, nav labels
- search bar shape and position
- card/list density
- detail-page structure
- login/register patterns
- right rail/sidebar content
- footer/legal/ICP-like elements
- key user flows: search, filter, detail, chat/contact, booking/apply/order

If accessible, download the public HTML/CSS only for structural measurement. Extract dimensions, selectors, spacing, and layout patterns; do **not** reuse proprietary assets or code.

Write down a short UI inventory before implementation.

### 2. Choose the horror allegory

Map the ordinary object to a cursed object:

| Ordinary site | Normal object | Cursed object | Ending document |
|---|---|---|---|
| Recruiting | job posting | night-shift job | permanent labor contract |
| Rental | apartment listing | 444/month unit | permanent lease |
| Hospital | appointment | night clinic visit | permanent medical record |
| Food delivery | meal/order | 04:04 order | order that never completes |
| Marketplace | secondhand item | item whose owner never left | transfer of ownership |
| Lost-and-found | found item | item claiming its owner | ownership/claim receipt |

Define:

- victim / previous participant name
- lure persona (HR, agent, doctor, seller, customer service)
- why the object is cheap/urgent/valuable
- rules the victim broke
- why the player is next
- how sharing saves the previous player by replacing them

### 3. Build the ordinary website first

Before horror effects, the page must pass a “first 30 seconds real” test:

- navigation and footer look complete
- normal listings/cards are plausible
- search/filter routes exist, even if mostly fake
- detail page has rich realistic content
- contact/chat widgets look operational
- the cursed object is present but not initially dominant

Use restrained commercial design. Avoid generic dark “AI horror” styling at the start.

### 4. Implement the stage machine

Use `js/horror-core.js` as the base or port its logic into the custom app.

Required states:

```text
lv0 normal website
lv1 subtle lure
lv2 local anomalies and discoverable clues
lv3 full-site corruption and personal address
lv4 pseudo-VR / first-person sequence
lv5 ending and chain sharing
```

Progression must tolerate nonlinear behavior:

- clicking/searching/scrolling increments `acts`
- time also advances the stage
- viewing unrelated objects eventually closes them or redirects to the cursed object
- entering the cursed detail page forces at least `lv2`
- at `lv3`, leaving the cursed route becomes difficult or impossible

Persist state under a unique `theme.key`.

### 5. Implement at least four clue systems

Use at least four of these:

1. image variants revealed by repeated clicking or timed replacement
2. expanding reviews/comments that become repetitive and personal
3. stage-aware fake chat answers
4. booking/application form that asks invasive environmental questions and captures the player's chosen name
5. recommendation modal whose close button evades the cursor
6. fake system dialogs using real time or battery level
7. title-bar manipulation when the tab loses focus
8. random brief text corruption that reverts
9. idle lurker image after several seconds without mouse movement
10. prevented navigation/back behavior at high stage

Do not reveal everything immediately. Let the player trigger the discovery.

### 6. Produce visual asset variants

For each key scene, create matched variants:

```text
normal        ordinary scene
subtle        same composition, small anomaly
ghost         same composition, clear figure/entity
close/jumpscare extreme final image
persona_normal / persona_ghost for the lure character
```

Keep camera angle, framing, lighting geometry, and perspective consistent. Use image generation, licensed assets, or original photography. Do not scrape the target site's media.

### 7. Use procedural audio

Use `js/audio.js`; initialize only after the first user click because of browser autoplay policy.

Recommended cues:

- normal notification ding early
- detuned ding and static at clue discovery
- knocking/steps during corruption
- drone/music box at `lv3`
- heartbeat in pseudo-VR
- silence before jumpscare
- scream/distortion at jumpscare

### 8. Pseudo-VR finale

Do not start with Three.js. The most reliable implementation is:

- full-screen 2D scene
- black radial-gradient mask following the mouse
- slight inverse parallax translation
- hotspots/buttons advancing scenes
- one scene changes to a ghost variant if the flashlight stays on the anomaly
- final scene removes control, waits in silence, then jumpscares

Only upgrade to WebGL/360 after this works.

### 9. Ending and sharing

The ending should be a diegetic document, not a plain “game over” page:

- labor contract / lease / medical record / order receipt
- player's captured name
- current time/date
- permanent/irrevocable clause
- reference to the previous victim
- if `from` exists, say that person has successfully left because the player replaced them

The share link must be:

```text
<base-url>/?from=<player-name>
```

A visitor arriving through that link should start at the normal-looking site, but the previous sharer's name appears in reviews, cards, chat, or the ending.

### 10. Validate before delivery

At minimum verify:

- initial page looks normal at `lv0`
- cursed detail reaches `lv2`
- at least two clues can be discovered
- stage reaches `lv3`
- corrupted branding/text appears
- fake chat works
- VR overlay opens
- ending route renders
- `?from=test` appears in the next playthrough
- `#reset` resets state
- static assets return HTTP 200 after deployment
- public URL works in a fresh browser state

## Implementation guidance for this repository

- `theme.config.js` is the main adaptation point.
- `app.js` and `css/site.css` are intentionally generic ordinary-site UI. Replace/rebuild them to match the target site closely.
- `js/horror-core.js` and `css/horror.css` are reusable and should remain mostly generic.
- Add theme-specific narrative copy in the app layer, not in the core engine.
- Keep all state local; do not send form data anywhere.

## Reference implementation

Study these when available:

- Live example: https://laplaceyoung.github.io/job-horror/
- Source: https://github.com/LaplaceYoung/job-horror

The reference is a recruiting-site adaptation. Do not merely reskin it if the target is a different kind of site: map the mechanics to the target domain.
