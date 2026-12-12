# Slovolov — funnel scenario sheet

Status: planning tool only, updated 12 December 2026. Scenario inputs below
are **not measured Slovolov conversion rates** and are not a forecast.

## Why 10,000 installs do not guarantee 500 active subscriptions

To reach 500 subscribers still active at the measurement date, the funnel
needs enough trial starts and paid starts to account for cancellation and
payment failure. Use the same date window and separate iOS/Android cohorts.

Formulae:

- paid starts required = target active paid subscribers / observed paid-start
  retention fraction at the reporting date;
- trial starts required = paid starts required / observed trial-to-paid rate;
- installs required = trial starts required / observed install-to-trial rate.

Illustrative sensitivity at 10,000 installs; this table varies only the share
of paid starts still active at the target reporting date and assumes, solely
for arithmetic, a 30% trial-to-paid rate:

| Paid-starts still active | Paid starts needed for 500 active | Trial starts needed at 30% trial→paid | Trials per 10,000 installs |
| ---: | ---: | ---: | ---: |
| 50% | 1,000 | 3,334 | 33.3% |
| 70% | 715 | 2,384 | 23.8% |
| 85% | 589 | 1,964 | 19.6% |

These are illustrative calculations, not recommended conversion benchmarks.
Replace both rates with observed store reports before making a forecast.
If the observed trial-start/install rate is below the last column, either the
install target must increase, trial conversion/retention must improve, or the
500-active target date must move.

## Weekly cohort table (one row per store × country × campaign × install week)

| Week | Store | Country | Source/campaign | Listing visits | Installs | First opens | Trials started | Paid starts | Active paid end-of-week | Renewals | Cancellations/refunds |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| (fill from reports) | | | | | | | | | | | |

Never infer paid subscribers from installs, trial starts, or App Store “In-App
Purchases” badges. Compare store reporting periods consistently and record
refunds/cancellations before calling a subscription active.

## Decision rules

1. If listing views are low, distribute useful parent content and improve
   search discovery; do not A/B test screenshots on an underpowered sample.
2. If visits are healthy but installs are weak, first remove factual listing
   contradictions and test one store asset/localization at a time.
3. If installs are healthy but trial starts are low, review paywall visibility,
   offer eligibility and the exact localized price shown by each store.
4. If trials are healthy but active paid users are low, prioritize onboarding,
   product value before trial end, cancellation reasons and renewal retention.
5. Promote only channels that produce attributable parent installs and later
   active paid cohorts; do not optimize for reach or clicks alone.

## Current status

No current Play Console or App Store Connect acquisition/subscription export
has been captured in this worktree. All live rates therefore remain unknown;
the scenario table must not be presented as Slovolov performance.
