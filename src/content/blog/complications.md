---
title: "Clock, weather and countdown in your fish tank widget"
description: "Put the time, the weather, your steps, a countdown or tonight's Moon in a corner of your aquarium widget: all eight complications and how to set them up."
published: 2026-11-09
updated: 2026-12-25
category: guides
order: 6
tank: { style: pumpkin, size: medium, fish: [clownfish, moorish_idol, regal_tang], complication: time }
related: ["design-a-tank", "best-widget-apps-iphone", "iphone-widget-not-updating"]
---
Borrowed from watch faces, a complication is a small, useful thing in a corner of the glass: white text or a glyph over the water, with a soft shadow so it reads on any style. A tank has one, in the corner you choose, and so does a [garden](/gardens/). It shows wherever the tank does: on the app's pages, in the widget, and in a tank you share. Complications come with **All Fish + Bugs**, lifetime or monthly.

## The eight

- **Time** shows the time of day in your device's own style, twelve- or twenty-four-hour.
- **Date** shows the weekday, the day and the month, in your region's order.
- **Weather** shows the conditions and the temperature where you are, under a symbol for the weather. Long condition names wrap onto two lines.
- **Step Goal** shows today's steps from Health, with a bar filling towards the goal you set.
- **Moon Phase** draws tonight's Moon, lit as it really is, and names it: new, waxing crescent, first quarter and so on through the month. It is drawn the right way up for your hemisphere.
- **Day Counter** counts the days since a date you choose, under a title of your own: days together, days since you moved, days since the cat arrived.
- **Countdown** counts the days until one: a birthday, a holiday, Christmas.
- **Clock** draws a little clock face, with an hour hand and a minute hand.

## Setting one up

<ol class="steps">
<li>Tap <strong>⋯</strong>, then <strong>Edit this tank</strong>.</li>
<li>Tap <strong>Complication</strong> at the bottom of the page.</li>
<li>Swipe through them. Each is shown in a corner of your own tank. Tap the one you like.</li>
<li>Under <strong>Settings</strong>, choose its <strong>Position</strong>. Pick a corner the props don't crowd. A day counter or a countdown also asks for a title and a date.</li>
<li>Tap the <strong>✓</strong> on the sheet, then the <strong>✓</strong> on the Edit Tank page to keep the tank.</li>
</ol>

To take a complication off, choose **None**.

## Permissions

Companions asks only when a complication needs something, and works without any of it.

- **Weather** needs your **location while you use the app**, asked for when you tap **Location** under Settings on the Complications sheet. Your approximate position goes to Apple's weather service for the forecast and nowhere else; the app itself keeps only which hemisphere you're in.
- **Step Goal** needs to **read your steps from Health**, asked for the first time you choose it. The app reads today's count only, never writes to Health, and keeps the count and your goal on your device so the widget can draw them.
- **Moon Phase** uses your location, if you've allowed it, only to tell which way up the Moon appears where you are. Without it, the Moon is drawn as seen from the northern hemisphere.

## How the weather stays fresh

A Home Screen widget can't fetch anything itself, so the app does the fetching: three times a day, around six in the morning, noon and six in the evening, it asks Apple Weather for the current conditions and the next thirty-six hours, hour by hour. The widget then follows that forecast through the day, changing its symbol and temperature on the hour, until the next fetch. The temperature unit follows your region, or set it under **Temperature** on the Complications sheet. Weather data is provided by Apple Weather; the legal attribution is linked beside the setting.

If the corner stays empty, see [why is the weather complication empty?](/help/weather-not-showing/)

## Where complications don't go

- The **Apple Watch** leaves the complication off; the watch has a clock of its own.
- A tank **shared** with someone who doesn't have All Fish + Bugs arrives without its complication, with a note saying so. The date and title of a day counter or a countdown are never shared at all.
- Each tank has one complication. For the time and the date together, use two tanks in two widgets.
