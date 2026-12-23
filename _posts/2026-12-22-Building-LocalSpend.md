---
layout: post
title: Building LocalSpend
---

I built LocalSpend because I wanted to track my expenses without being tracked by third parties.

A single receipt can tell you where I was, when I was there and what I bought. Put a month’s worth together and you get a pretty good idea of my daily routine. That’s why LocalSpend processes receipts and stores my spending history on my iPhone. There’s no account to create and nothing to upload.

## How LocalSpend works

Say I’ve just ordered dinner on Wolt. With the order still on screen, I can run a Shortcut that sends a screenshot straight to LocalSpend.

Apple’s Vision framework reads the text and tells me where it appears on the receipt. I use those coordinates to match “Total” on the left with the amount on the right.

I built the app with React Native and TypeScript. I bundled the receipt parser with esbuild so Swift can run it through JavaScriptCore. That lets the app, share extension and Shortcuts use the same parsing rules.

The app and its extensions share a SQLite database through an iOS App Group. For Wolt orders, the order number prevents duplicates. Receipts that need a second look stay in a separate table until I approve them.

[![LocalSpend data flow. Receipt images go through Vision and the parser. Manual entries and authorised Wallet imports go straight to SQLite. Reports and Chat use saved expenses.](/assets/localspend-data-layers.svg)](/assets/localspend-data-layers.svg)

## From screenshot to expense

In one of my tests, two cheeseburgers and fries cost €32.40. With €3.99 for delivery and a €1.99 service fee, LocalSpend records €38.38.

<figure class="app-demo">
  <img src="/assets/localspend-demo.webp" width="414" height="900" loading="lazy"
    alt="LocalSpend imports a receipt screenshot, saves €38.38 under Food delivery and shows the items and fees in History.">
  <figcaption>Sample receipt import <a href="/assets/localspend-demo.gif">Play demo</a></figcaption>
</figure>

Then I change one digit in the total to make it €88.38. Even with text recognition confidence set to 100%, LocalSpend flags the mismatch for review.

When I ask Chat how much I spent on food delivery this month, only saved expenses count. Apple Intelligence can help interpret the question and explain the result. LocalSpend handles the maths either way.

If you’re curious how much those takeaway orders add up to, [download LocalSpend from the App Store](https://apps.apple.com/us/app/localspend-expense-tracker/id6826622402) and scan your last few receipts. Your first 10 scans are free, and you don’t need an account.
