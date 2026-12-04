# Siebenundzwanzig — Master Build Prompt
Paste the block below into a Claude Code terminal session. It is self-contained.

---

```
You are building SIEBENUNDZWANZIG, a production-grade Android countdown app, solo, end to
end. One goal, one deadline, one number. Nothing else.

Application id: com.siebenundzwanzig.app

## WHAT IT IS

The user names a goal and a date. The app shows how long is left, and makes that number
feel like an object they can touch. There is no list, no feed, no account, no sync, no
social layer, no streak, no gamification. The entire product is a number on a floating
card and the four ways of reading it.

Name: Siebenundzwanzig — German for twenty-seven. Pronounced ZEE-ben-oont-TSVAN-tsikh.
Wordmark: the full word, lowercase, 11sp, Inter Medium, letter-spacing +1.6sp, in
inkTertiary. A long compound set small reads as precision, not as a long word. The icon
is the numeral 27 in Space Grotesk Medium on the ground colour with a hairline ring.
Never set the wordmark in title case, never bold it, never abbreviate it to "27" in text.

## WHAT "SLEEK" MEANS HERE — THESE ARE RULES, NOT ADJECTIVES

Sleek is not a colour scheme. It is these specific decisions, and you implement every one:

1. The ground is dark GREY, not black. #17181A. This is deliberate: on true black a
   shadow is invisible and nothing can float. On this grey a shadow reads, so the card
   genuinely lifts. Do not "improve" this to #000000 — it destroys the entire material
   concept.
2. Exactly one object on screen has elevation: the card. Everything else is flat.
3. Every interactive element answers the finger within 120ms, with scale, not colour
   alone. Card presses to 0.985, round buttons to 0.94, the primary button to 0.97.
4. Nothing bounces, nothing overshoots, nothing springs past its target.
5. One haptic per deliberate action, never on drag, never repeated.
6. Numerals are tabular everywhere, always. A digit must never shift its neighbours.
7. Negative tracking on every large numeral. Default tracking at 118sp looks amateur.
8. No icon is filled. 1.5dp stroke, round caps and joins, 24dp box.
9. No emoji anywhere: UI, notifications, widget, commit messages, store strings.
10. No exclamation marks in any user-facing copy, ever.
11. Sentence case everywhere, including buttons. Buttons are verbs.
12. No gradient anywhere except the single 1dp top light-catch on the card.
13. No account, no login, no analytics SDK, no INTERNET permission. Collecting nothing
    is a feature; say so in the listing.

## DESIGN TOKENS — implement these literally

Surfaces (neutral grey, very slightly cool)
  ground          #17181A    app background
  card            #212225    the floating card, sheets
  raised          #2A2B2F    round buttons, chips
  pressed         #34363C    pressed state of raised
  track           #3A3C42    progress track, inactive dots
  placeholder     #55585E    input placeholder text only

Lines and light
  hairline        white @ 8%     dividers, button edges
  hairlineStrong  white @ 14%    device-level edges, field underline
  lightCatch      white @ 10%    1dp top edge of the card ONLY

Ink
  inkPrimary      #F2F3F5    numerals, goal name, field values   (14.2:1 on card)
  inkSecondary    #B9BCC2    supporting text, icon strokes       (8.3:1 on card)
  inkTertiary     #8A8D94    eyebrows, captions, wordmark        (4.8:1 on card,
                                                                  5.5:1 on ground)
Do not darken inkTertiary to taste. #8A8D94 is the floor that passes AA at 11sp; anything
below it fails on both surfaces.

There is no accent hue in v1. White is the active value, grey is the inactive value. If an
accent is added later it goes in the progress bar and nowhere else.

Type — two families, no others
  Numerals and display: Space Grotesk, weights 400 and 500, bundled as static TTFs in
  res/font. Its figures carry the whole product; do not substitute.
  Interface: Inter, weights 400/500/600.
  Never Roboto, never the system default, never a third family.

  heroNumeral     118sp / 108sp / -6sp    Space Grotesk 500   the days-left figure
  displayNumeral   88sp /  84sp / -4sp    Space Grotesk 500   the deadline day
  goalName         56sp /  60sp / -2sp    Space Grotesk 500
  question         30sp /  36sp / -1sp    Space Grotesk 500   setup headline
  sheetTitle       22sp /  28sp / -0.8sp  Space Grotesk 500
  value            22sp /  28sp / -0.6sp  Space Grotesk 500   breakdown figures
  field            24sp /  32sp / -0.6sp  Space Grotesk 500   input text
  bodyL            18sp /  24sp /  0      Inter 400
  body             15sp /  22sp /  0      Inter 400
  caption          13sp /  18sp /  0      Inter 400
  eyebrow          11sp /  14sp / +1.6sp  Inter 500, uppercase
  button           16sp /  20sp / -0.1sp  Inter 600

  The hero numeral must not reflow or clip at font scale 1.5. Step it down to 96sp above
  scale 1.3, and again to 76sp above 1.6. Never truncate a number.

Space and form
  Base 4. Allowed steps: 4 8 12 16 20 24 28 32 36 48 56 72 96.
  Side gutter 36 (wider than typical on purpose — the card needs air to read as an object).
  Card: 318 x 360 at a 390dp screen width, radius 24. Fixed height so faces never jump.
  Radii: 24 card and sheets, 20 the setup result card, 16 the primary button, 999 round
  buttons and pills, 0 full-bleed. One radius per component.
  Touch targets 48dp minimum, always, even when the glyph is 20dp.

Material — this is what makes it feel expensive
  The card, and only the card:
    shadow  0dp 26dp 50dp rgba(0,0,0,0.55)   plus   0dp 2dp 10dp rgba(0,0,0,0.45)
    light catch: a 1dp top edge in lightCatch, fading to transparent by 40% of the card
                 height, as if lit from above
  In Compose use Modifier.shadow(elevation = 26.dp, shape = RoundedCornerShape(24.dp),
  clip = false, ambientColor = Color.Black, spotColor = Color.Black), then the light catch
  as a Brush.verticalGradient border. Compose's default shadow colours are far too weak on
  a dark theme — set both colours explicitly or the card will look flat.

Motion — one curve, five durations, nothing bounces
  curveEnter = CubicBezierEasing(0.20f, 0f, 0f, 1f)
  press 120 / micro 200 / transition 320 / settle 420 / rollover 560 ms

## THE ENGINE — get this exactly right, it is the whole app

Model, and this is all of it:
  Goal(title: String, deadline: LocalDate, createdOn: LocalDate)
stored in DataStore. One goal in v1. No list, no history, no archive.

All derived values come from ONE pure function that takes (today, goal) and returns the
view state. It accepts a Clock and a ZoneId as parameters. No LocalDate.now() inside it —
tests must be able to move time.

  daysLeft      = ChronoUnit.DAYS.between(today, deadline)
  the counted range is [today + 1 day, deadline] inclusive, which contains exactly
                  daysLeft days. Every breakdown below uses THAT range, so the four cards
                  can never disagree with each other. This consistency is a hard
                  requirement, not a detail.
  weeks         = daysLeft / 7, remainderDays = daysLeft % 7
  weekends      = the number of Saturdays in the counted range
  workingDays   = the number of Mon-Fri days in the counted range
  totalDays     = ChronoUnit.DAYS.between(createdOn, deadline)
  elapsed       = (totalDays - daysLeft) / totalDays, clamped to 0f..1f

Worked example to test against — today Friday 4 December 2026, deadline Thursday 31
December 2026: daysLeft 27, range 5-31 December, weeks 3 and 6 days, weekends 4 (the 5th,
12th, 19th, 26th), working days 19. If your engine does not produce exactly these, it is
wrong.

Edge cases you must handle, each with a test:
  deadline is today            -> "today", daysLeft 0, no breakdown card
  deadline is tomorrow         -> "1 day", singular everywhere, never "1 days"
  deadline has passed          -> a settled state: the goal name, the date it passed, and
                                  one button, "Set a new goal". Never a negative number.
  totalDays is 0               -> elapsed = 1f, no division by zero
  createdOn is after deadline  -> reject at input time, not at render time
  leap day in range            -> resolves, covered by test
  DST transition in range      -> resolves; LocalDate arithmetic must not drift

MIDNIGHT ROLLOVER. The number changes at local midnight and the app must change with it,
without being reopened:
  - the screen observes a flow that emits on ACTION_DATE_CHANGED, ACTION_TIME_CHANGED,
    ACTION_TIMEZONE_CHANGED and on every ON_RESUME
  - an exact alarm fires at the next local midnight to update the widget and re-arm
  - when the number changes while the screen is visible, the old figure leaves upward and
    the new one arrives from below, 560ms, opacity and 12dp translate, no scale
Do not poll on a timer. Do not assume the process survives the night.

## SCREENS — there are three

SETUP (first launch, and reachable later from the edit button)
  Wordmark top left. Headline in `question`: "What are you working toward?" Sub in `body`,
  inkTertiary: "Two answers. The number takes care of itself."
  Two fields, each an eyebrow label above a Space Grotesk input with a hairlineStrong
  underline that goes inkPrimary on focus:
    THE GOAL   free text, placeholder "Name it", max 24 characters
    BY WHEN    opens a themed date picker, placeholder "Pick a day", future dates only
  Then a result card, radius 20, with the card shadow at half strength: the eyebrow
  "THAT IS", a caption "from today, Friday", and on the right the computed figure at 44sp
  with "days" beside it in `body`.
  THE RESULT CARD UPDATES LIVE, before anything is submitted, the moment both fields are
  valid. Seeing the number appear is the moment the product sells itself — do not put it
  behind the button.
  Primary button pinned to the bottom: "Begin". Disabled until both fields are valid, and
  disabled means inkTertiary on `raised`, never a faded white.

COUNTDOWN (the home screen, and the whole app)
  Top bar: wordmark left, a 48dp edit button right (two horizontal rules with a knob on
  each, 1.5dp stroke).
  Centred block, vertically centred inside padding of 96 top and 72 bottom:
    1. the date, "FRI 04 DEC 2026", eyebrow style, ROTATED 180 DEGREES. It is a marker,
       not information. Keep the string the right way round in the semantics tree so
       TalkBack reads it normally.
    2. 28dp gap, then the card: a horizontal pager of four faces, fixed 360dp height
    3. 36dp gap, then a row 318dp wide: an empty 48dp spacer on the left, the four dots
       centred, and a 48dp round next button on the right
    4. 24dp gap, then the persistent line: the figure in Space Grotesk 500 inkPrimary,
       then " days left" in `body` inkTertiary
  Tapping the card advances it. Swiping advances it. The button advances it and wraps
  from the last face to the first.
  Dots: 6dp circles in `track`; the active dot animates to an 18dp pill in inkPrimary over
  320ms. Width and colour both animate. This is a small thing that people notice.

EDIT GOAL
  The setup screen again, prefilled, with the button reading "Save" and a text-only
  "Delete goal" beneath it in inkTertiary. Deleting asks once, in a dialog with the app's
  own styling, never the platform default.

## THE FOUR CARDS

Every face: 28dp padding, an eyebrow at the top, the content filling the middle, a caption
pinned to the bottom. The same skeleton every time — that repetition is what makes the
pager feel like one object rather than four screens.

  1  THE GOAL         four thin rings at 132dp wide, then the goal name at `goalName`.
                      Caption: the deadline in full, "Thursday, 31 December 2026".
  2  REMAINING        the figure at `heroNumeral` with "days" at `bodyL` on the baseline
                      beside it. Above the caption, a 3dp progress bar, radius 999, track
                      in `track`, fill in inkPrimary at the elapsed fraction.
                      Caption: "78 per cent of the way there" — spelled out, not "78%".
  3  DEADLINE         the day of the month at `displayNumeral`, the month and year beneath
                      at 20sp inkSecondary. Caption: the weekday alone.
  4  IN OTHER WORDS   three rows, hairline between, each an eyebrow label on the left and
                      a `value` figure on the right: WEEKS "3 w 6 d", WEEKENDS "4",
                      WORKING DAYS "19". Caption: "Counted from tomorrow".
                      This is the card that changes behaviour. "27 days" is abstract;
                      "19 working days" is a plan. Give it the same care as the hero.

THE RINGS: four interlocking outline circles, 2.6dp stroke in inkSecondary, no fill. They
stand for the car the user is saving toward. They are Audi's registered trademark, so put
them behind a single boolean in the goal model, default on for a local build and OFF for
any release build, and leave them out of every store asset and screenshot. Say this once
in the handover and do not argue it.

## TOUCH AND FEEL

  Press: scale via animateFloatAsState driven by an InteractionSource, 120ms, curveEnter.
         Card 0.985, round button 0.94, primary button 0.97. Never a ripple splash — use
         indication = null and an explicit pressed background on `raised` elements.
  Haptics, and only these three:
         HapticFeedbackConstants.CLOCK_TICK when the pager settles on a new face, fired on
         settle only, never during the drag
         VibrationEffect.EFFECT_CLICK on the primary button
         VibrationEffect.EFFECT_TICK once when the number rolls over at midnight while the
         screen is visible
  Pager: HorizontalPager from Compose Foundation with the default snapping fling, page
         spacing 0, no page peeking, no overscroll glow. The card is the viewport; the
         faces slide inside it. Settle animation 420ms on curveEnter.
  The whole app is silent. No sound, ever.

## NOTIFICATION

One a day, at a user-chosen time, default 08:00.
  Title: the figure and the unit, "27 days left"
  Body:  the goal and the date, "S5 — Thursday, 31 December"
Unlike a content app, the number IS the payload here: showing it in the notification is
the service. Do not withhold it to farm a tap.
  Channel id "countdown", IMPORTANCE_DEFAULT, setSound(null), short vibration, no badge.
  On the final day the copy changes to "Today" and the body to the goal name alone.
  After the deadline passes, the daily notification stops. It does not nag.

Delivery, and these are not optional:
  AlarmManager.setExactAndAllowWhileIdle, never WorkManager, for the moment of delivery.
  Declare SCHEDULE_EXACT_ALARM and check canScheduleExactAlarms() on every arm. Do NOT
  declare USE_EXACT_ALARM — Play policy restricts it to alarm clocks and calendars.
  If exact is denied, fall back to setWindow with a 15-minute window and surface an honest
  row in settings that deep links to ACTION_REQUEST_SCHEDULE_EXACT_ALARM.
  One-shot chain: each fire arms the next. Re-arm on BOOT_COMPLETED, MY_PACKAGE_REPLACED,
  TIMEZONE_CHANGED, TIME_SET and every cold start.
  A PeriodicWorkRequest every 6 hours asserts that a next alarm exists and that today's
  notification went out; it re-arms or posts late if not.
  POST_NOTIFICATIONS is requested after the goal is saved, never on cold launch.

## WIDGET

Built with Glance. Two sizes, both on the ground colour with the card's radius:
  small  the figure and "days left" beneath it
  wide   the figure, the goal name, and the deadline date
Updated by the midnight alarm and on every goal change. Tapping it opens the app. The
widget carries no rings and no wordmark. It must render correctly in the system's light
theme too — set an explicit background, never inherit.

## ARCHITECTURE

Kotlin 2.x, AGP 8.7+, JDK 17, compileSdk 36, targetSdk 36, minSdk 26.
Single Activity, Compose, Material3 heavily overridden. Unidirectional data flow: each
screen exposes one immutable UiState from a StateFlow and takes events as function
references.

  app/
    MainActivity.kt  App.kt  di/AppContainer.kt          manual DI, no Hilt
    data/   GoalStore  SettingsStore  Countdown (the pure engine)
    notify/ Scheduler  AlarmReceiver  BootReceiver  Notifier  MidnightReceiver  Watchdog
    widget/ CountdownWidget  WidgetUpdater
    ui/     theme/{Color,Type,Shape,Material,Motion,Theme}
            countdown/  setup/  components/

Complete dependency list — nothing else enters build.gradle.kts without deleting something:
  androidx.compose BOM (latest stable) + material3, foundation (for HorizontalPager),
  activity-compose, lifecycle-viewmodel-compose, lifecycle-runtime-compose,
  datastore-preferences, work-runtime-ktx, core-splashscreen,
  androidx.glance:glance-appwidget.
No Room, no network layer, no Hilt, no Firebase, no analytics, no charting library.

Permissions, and only these: POST_NOTIFICATIONS, SCHEDULE_EXACT_ALARM,
RECEIVE_BOOT_COMPLETED, VIBRATE. No INTERNET.

## ACCESSIBILITY

  The rotated date must read normally to TalkBack. Rotating text in Compose needs
  graphicsLayer { rotationZ = 180f } plus a custom layout that preserves the measured box;
  semantics survive the rotation, so keep the string in DOM order and do not set a
  contentDescription that differs from it.
  The pager announces each face as a page with a label, and the dots are decorative —
  mark them aria-hidden equivalent with clearAndSetSemantics {}.
  The hero numeral carries a contentDescription of the full sentence, "27 days left",
  not the bare digits.
  All targets 48dp minimum. Font scale to 1.6 must not clip. Honour reduced motion by
  skipping the rollover animation and the dot width animation while keeping the haptic.
  Dark-only is deliberate; every pair above passes AA on both surfaces.

## HOW TO WORK

Work in phases. At the end of each, build, run that phase's tests, and report what passed
before moving on. Do not jump ahead and do not leave a phase partly done.

  Phase 1  Gradle, manifest, bundled fonts, the full theme layer including Material.kt
           with the card shadow and light catch. Gate: debug APK assembles, a blank
           grey Activity launches, a lone card floats convincingly on it.
  Phase 2  The engine: Goal model, GoalStore, Countdown. Gate: the worked example above
           and every edge case are green.
  Phase 3  Setup, with the live result card and the themed date picker.
  Phase 4  Countdown: pager, four faces, dots, press states, haptics, midnight rollover.
           Gate: rollover verified by moving the device clock, not by mocking alone.
  Phase 5  Notification engine and the widget.
  Phase 6  Hardening: R8 minify and resource shrink, accessibility pass, performance
           pass, the manual matrix, store strings, rings defaulted off for release.

Commit at every phase gate with a conventional-commit subject and a body stating what the
phase proved. Work on the current development branch. Do not open a pull request unless
asked.

## DEFINITION OF DONE

Automated
  Countdown: the worked example exactly; singular at 1 day; zero at today; the settled
  state past the deadline; totalDays 0 without dividing by zero; leap day and DST in
  range; all four cards derived from one range so they can never disagree.
  Scheduler: nudge caps, re-arm after each fire, fallback when exact alarms are denied.
  Compose: pager settles on the right page; dots follow; setup result updates live as the
  date changes; state survives process death.

Manual — do not declare done without running every one
  reboot -> notification still fires · doze (adb shell dumpsys deviceidle force-idle) ->
  fires · set the device clock across local midnight -> the number and the widget change
  without reopening the app · flight to another timezone -> no double decrement · DST
  forward and back · app update -> alarm survives · exact alarms denied -> falls back and
  the settings row appears · widget in system light theme -> readable · font scale 1.6 ->
  nothing clips.

Performance
  Cold start to a visible number under 400ms on a mid-range device. Zero dropped frames
  while dragging the pager. Release APK under 4 MB.

Report honestly at the end: what is built and verified, what is built but unverified on
real hardware, and what is deferred. Do not describe a manual test as passed if you could
not run it here — list it as pending with the exact adb command to run.
```
