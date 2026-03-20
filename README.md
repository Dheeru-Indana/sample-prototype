# GigKavacham

### AI-Powered Parametric Income Insurance for India's Gig Workers

> "When the city stops, your income doesn't."

[![Phase](https://img.shields.io/badge/Phase-1%20%7C%20Ideation%20%26%20Foundation-blue)](.)
[![Hackathon](https://img.shields.io/badge/Guidewire-DEVTrails%202026-orange)](.)
[![Status](https://img.shields.io/badge/Status-Active-brightgreen)](.)

| | |
|---|---|
| **Hackathon** | Guidewire DEVTrails 2026 — Unicorn Chase |
| **Phase** | Phase 1 — Ideation & Foundation |

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Solution Overview](#2-solution-overview)
3. [Persona and Scenarios](#3-persona-and-scenarios)
4. [Application Workflow](#4-application-workflow)
5. [Weekly Premium Model](#5-weekly-premium-model)
6. [Parametric Triggers](#6-parametric-triggers)
7. [Platform Choice](#7-platform-choice)
8. [AI and ML Integration Plan](#8-ai-and-ml-integration-plan)
9. [Key Differentiators](#9-key-differentiators)
10. [Tech Stack](#10-tech-stack)
11. [Development Roadmap](#11-development-roadmap)
12. [Team](#12-team)
13. [Submission Checklist](#13-submission-checklist)

---

## 1. Problem Statement

India has over **12 million platform-based delivery partners** working for Zomato, Swiggy, Zepto, Amazon, and similar platforms. These workers are the backbone of India's three-lakh-crore quick commerce economy — yet they operate with no financial safety net.

External disruptions — extreme weather, severe pollution, floods, and unplanned curfews — can halt deliveries entirely, causing workers to lose **20 to 30 percent of their monthly income** in a single bad week. A Swiggy rider in Chennai earning Rs 800 per day loses Rs 3,200 in four rain-disrupted days. There is no compensation, no insurance product designed for them, and no system that acknowledges the loss.

The gap is structural:

| What exists today | What gig workers actually need |
|---|---|
| Annual health or life insurance | Weekly income protection |
| Manual claim submission | Zero-touch automated payouts |
| Fixed premium for all workers | Risk-adjusted pricing per zone |
| Days or weeks for settlement | Instant payout on the day of disruption |
| Complex onboarding processes | Two-minute signup on any device |

GigKavacham is built to close this gap entirely.

---

## 2. Solution Overview

**GigKavacham** is an AI-powered parametric income insurance platform designed exclusively for food delivery partners on Zomato and Swiggy. It continuously monitors real-time environmental and social disruption signals across delivery zones. When a composite disruption threshold is crossed, the platform **automatically initiates a claim and disburses the payout** — with no action required from the worker.

**What makes it parametric:** Payouts are triggered by objective, measurable external parameters — rainfall intensity, air quality index, platform order-volume drop — not by manual claim submission or loss assessment. The moment conditions cross the defined threshold, money moves.

**Coverage scope (strictly enforced):**

| Covered | Not Covered |
|---|---|
| Income lost due to weather disruptions (heavy rain, extreme heat, flooding) | Vehicle repair costs |
| Income lost due to environmental disruptions (hazardous AQI or pollution) | Health or accident expenses |
| Income lost due to social disruptions (curfews, zone closures, local strikes) | Platform-side issues such as app downtime or surge pricing changes |

---

## 3. Persona and Scenarios

### Primary Persona

```
Name      : Ravi Kumar
Age       : 28
Platform  : Swiggy
City      : Chennai, Tamil Nadu
Zone      : T. Nagar to Adyar corridor
Hours     : 10 AM to 10 PM, 12 hours per day, 6 days per week
Income    : Rs 700 to Rs 900 per day (average Rs 800 per day, Rs 4,800 per week)
Device    : Android (budget range), WhatsApp as primary communication channel
Savings   : Near-zero monthly surplus
Key Pain  : Northeast Monsoon (October to December) costs him 3 to 5 working days per month
```

> **Note for the team:** If you wish to anchor the persona to your own city such as Bengaluru, Hyderabad, or Mumbai, replace the city name, zone references, and monsoon season details with locally relevant information before submitting.

---

### Scenario 1 — Heavy Rain (Environmental Trigger)

> *Wednesday, 14 October. 3 PM. The IMD red alert was issued but Ravi had no idea. By 4 PM, rainfall in T. Nagar crosses 42mm per hour. Both Zomato and Swiggy show near-zero orders in his zone. Ravi sits at his tea stall watching the rain, knowing he is losing Rs 400 for every hour he cannot ride.*

**Without GigKavacham:** Ravi loses Rs 2,400 that evening with no recourse.

**With GigKavacham:**

1. At 4:12 PM, the Trigger Monitor detects a Disruption Composite Score (DCS) of 0.82 in the T. Nagar zone, above the 0.70 threshold.
2. The Fraud Validator cross-checks: the rainfall API confirms 42mm per hour; the Swiggy order index for zone T05 is down 68 percent from its 30-day baseline.
3. At 4:15 PM, a claim is auto-generated. Ravi's payout = 6 hours × Rs 100 per hour = **Rs 600**.
4. A Razorpay sandbox transaction initiates a UPI transfer to Ravi's account.
5. Ravi receives a WhatsApp message: *"GigKavacham: Heavy rain detected in your zone. Rs 600 has been credited to your account. Stay safe."*

**Total time from disruption to payout: under 5 minutes. Zero action required from Ravi.**

---

### Scenario 2 — Curfew / Zone Closure (Social Trigger)

> *Saturday. A local political event triggers an unannounced curfew across three zones in North Chennai. Priya, a delivery partner in Anna Nagar, cannot complete her scheduled 8-hour shift.*

**With GigKavacham:**

1. The social disruption feed flags Anna Nagar zones N02, N03, and N04 based on a mock curfew API and local news keyword monitoring.
2. Priya's policy covers Anna Nagar. The DCS social component registers 1.0, the maximum binary flag for a confirmed curfew.
3. Payout calculated: 8 hours × Rs 85 per hour = **Rs 680**, credited automatically.
4. The insurer dashboard logs the event, identifies 47 other affected workers in the flagged zones, and processes batch payouts.

---

### Scenario 3 — Hazardous AQI (Environmental Trigger)

> *November. Diwali pollution combined with vehicular emissions pushes Delhi's AQI to 380 (Hazardous). Zomato delivery partner Arjun in Dwarka cannot safely work outdoors.*

**With GigKavacham:**

1. The AQICN API feeds a real-time AQI reading of 380 for Dwarka zone D11.
2. The DCS environmental component triggers at AQI above 300.
3. Arjun's payout is processed automatically for his standard scheduled hours.
4. The system logs: disruption type = AQI, zone = D11, severity = Hazardous, claims processed = 94.

---

### Scenario 4 — Fraud Attempt (Fraud Detection)

> *A worker submits a manual override request claiming a rain disruption in Koramangala on a clear day.*

**GigKavacham response:**

1. No automated trigger was generated for that zone. The weather API shows 0mm rainfall; the DCS for the zone reads 0.12.
2. The manual override request is routed to the Fraud Validator.
3. A claim fingerprint check is run. GPS data shows the worker was actively completing deliveries during the claimed disruption window.
4. Fraud probability score = 0.94. The claim is **automatically rejected** and flagged for insurer review.
5. The worker's Shield Score is penalised and the insurer is notified via the admin dashboard.

---

## 4. Application Workflow

### High-Level Flows

```
WORKER JOURNEY
--------------
Sign Up  -->  Risk Profile  -->  Premium Quote  -->  Buy Policy
                                                          |
                                          Active Coverage (trigger monitor runs every 30 min)
                                                          |
                                          Disruption Detected  -->  Fraud Check  -->  Auto Payout
                                                          |
                                          WhatsApp Notification  <--  Worker Dashboard Update


INSURER JOURNEY
---------------
Zone Heat Map  -->  Live DCS Monitor  -->  Claim Pipeline
                                               |
                              Loss Ratio Dashboard  -->  Fraud Queue  -->  Payout Approvals
                                               |
                                   Predictive Analytics (next-week liability forecast)
```

### Step-by-Step Flow

| Step | Actor | Action | System Response |
|---|---|---|---|
| 1 | Worker | Opens GigKavacham, enters name, phone, platform, city zone, and declared weekly earnings | Account created; zone risk score fetched |
| 2 | System | Runs ML risk scoring on zone, platform, earnings, and seasonal risk | Weekly premium calculated in the Rs 29 to Rs 99 range |
| 3 | Worker | Reviews premium quote alongside the income sandbox estimate | Informed purchase decision |
| 4 | Worker | Pays weekly premium via UPI through Razorpay | Policy activated; coverage start time logged |
| 5 | System | Trigger Monitor polls weather, AQI, and social disruption APIs every 30 minutes | DCS computed per zone per cycle |
| 6 | System | DCS crosses 0.70 in a worker's zone | Claim auto-generated with fingerprint |
| 7 | Fraud Engine | Validates GPS coordinates, platform order index, and weather cross-reference | Claim approved or flagged |
| 8 | Payout Service | Razorpay UPI transfer initiated | Funds in worker's account within minutes |
| 9 | Worker | Receives WhatsApp notification confirming the credited amount | Trust reinforced; renewal likelihood increases |
| 10 | Insurer | Dashboard reflects the claim event, heat map updates, loss ratio recalculates | Full audit trail maintained |

---

## 5. Weekly Premium Model

### Design Principle

Gig workers earn, spend, and plan in weekly cycles. Annual or monthly premiums create an affordability and friction barrier that prevents adoption. GigKavacham charges a weekly premium every Sunday night via UPI auto-debit. Workers can pause or renew weekly with no lock-in.

### Base Premium Tiers

| Tier | Weekly Premium | Maximum Weekly Payout | Target Segment |
|---|---|---|---|
| Basic Shield | Rs 29 | Rs 1,500 | Part-time workers under 20 hours per week |
| Standard Shield | Rs 49 | Rs 3,000 | Full-time workers earning Rs 500 to Rs 800 per day |
| Pro Shield | Rs 79 | Rs 5,000 | High-earning riders earning Rs 800 to Rs 1,200 per day |

The onboarding AI auto-recommends a tier based on declared weekly earnings. The worker may adjust freely before purchase.

### Dynamic Adjustment Formula

```
Final Weekly Premium = Base Premium
                     x Zone Risk Multiplier    (range: 0.8 to 1.4)
                     x Seasonal Factor         (range: 0.9 to 1.5)
                     x Shield Score Discount   (range: 0.80 to 1.0)

Zone Risk Multiplier  : Based on historical disruption frequency in the registered zone
Seasonal Factor       : Elevated during monsoon months; moderate during summer heat peaks
Shield Score Discount : Fraud-free, consistently renewed workers receive up to 20% off
```

**Worked example — Ravi, T. Nagar, Chennai, October:**

```
Base premium          : Rs 49  (Standard Shield)
Zone Risk Multiplier  : 1.3    (T. Nagar is at the 62nd percentile for flood frequency in Chennai)
Seasonal Factor       : 1.4    (Northeast Monsoon onset in October)
Shield Score Discount : 0.9    (Silver tier — 3 months claim-free)

Final Premium = Rs 49 x 1.3 x 1.4 x 0.9 = Rs 80.03  -->  rounded to Rs 80 per week
```

### Payout Calculation Formula

```
Daily Rate  = Declared Weekly Earnings / 5 working days
Hourly Rate = Daily Rate / 8 working hours

Payout = Hourly Rate x Disrupted Hours x DCS Severity Multiplier

DCS Severity Multiplier:
  DCS 0.70 to 0.80  -->  0.6x  (partial disruption)
  DCS 0.80 to 0.90  -->  0.8x  (significant disruption)
  DCS 0.90 to 1.00  -->  1.0x  (full disruption)
```

**Worked example:** Ravi (Rs 4,800 per week declared) — Daily rate Rs 960 — Hourly rate Rs 120. Six disrupted hours, DCS = 0.85. Payout = Rs 120 x 6 x 0.8 = **Rs 576**.

### Policy Constraints

- Minimum coverage period: one week; no partial-week policies
- Maximum weekly payout: capped at the declared daily rate multiplied by five
- Waiting period: none — coverage activates immediately on payment confirmation
- Renewal: automatic via UPI mandate; the worker may pause before Sunday midnight each week

---

## 6. Parametric Triggers

### The Disruption Composite Score

GigKavacham does not use single-threshold triggers. All active signals are combined into a weighted **Disruption Composite Score (DCS)** computed per delivery zone every 30 minutes:

```
DCS = (0.30 x Rainfall Score)
    + (0.20 x AQI Score)
    + (0.15 x Temperature Score)
    + (0.25 x Order Drop Score)
    + (0.10 x Social Disruption Score)

Weights sum to 1.0
A claim is triggered when DCS >= 0.70
```

This composite approach is more accurate than any single threshold. A mild drizzle alone will not trigger a claim. However, mild drizzle combined with elevated AQI and a 50 percent drop in platform order volume will.

### Trigger Definitions

| ID | Trigger | Signal | Data Source | Scoring Logic |
|---|---|---|---|---|
| T1 | Heavy Rainfall | Precipitation (mm/hr) | OpenWeatherMap API | 0 below 10mm; 1.0 at or above 50mm (linear) |
| T2 | Severe AQI | Air Quality Index | AQICN.org API | 0 below AQI 150; 1.0 at or above AQI 400 |
| T3 | Extreme Heat | Temperature (degrees C) | OpenWeatherMap API | 0 below 38°C; 1.0 at or above 45°C |
| T4 | Platform Order Drop | Zone order index vs 30-day baseline | Mock platform API | 0 below 20% drop; 1.0 at or above 60% drop |
| T5 | Social Disruption | Curfew or strike flag (binary) | Mock social feed + news keyword scan | 0 if no event; 1.0 if confirmed |

### Monitoring Loop

```
Every 30 minutes, for each active delivery zone:

  1. Fetch T1, T2, T3 from weather and AQI APIs
  2. Fetch T4 from the platform order index mock service
  3. Check T5 from the social disruption feed
  4. Compute DCS

  If DCS >= 0.70:
    - Identify all workers with active policies in this zone
    - Route each claim to the Fraud Validator
    - On validation pass: auto-generate claim, trigger payout
    - Update the zone heat map on the insurer dashboard
    - Send WhatsApp and push notifications to affected workers
```

### Monsoon Mode

For South Indian cities, Monsoon Mode activates from 1 October to 31 December. For North and West Indian cities, it activates from 1 June to 30 September.

During Monsoon Mode:
- The DCS claim threshold is lowered from 0.70 to 0.60
- The payout severity multiplier increases by 1.25x
- Workers in high-risk zones receive advance alerts 24 hours before predicted high-DCS days

---

## 7. Platform Choice

### Decision: Progressive Web App — Web-first, Mobile-ready

GigKavacham is built as a React-based Progressive Web App (PWA) rather than a native mobile application.

| Consideration | Web PWA | Native Mobile App |
|---|---|---|
| Demo accessibility for judges | Shareable URL; no install required | Requires APK sideload or app store review |
| Development speed across 6 weeks | Single codebase | Separate iOS and Android builds |
| Offline capability | Service workers provide offline access | Native advantage but not required for MVP |
| Worker adoption | Works on any Android browser | App install adds friction |
| WhatsApp integration | Complementary; bot works independently | Redundant alongside a native app |
| Insurer admin dashboard | Full desktop experience | Poor UX on mobile screens |

The primary real-world adoption channel for workers is the WhatsApp bot — once enrolled, workers need never open the app again. The web interface serves onboarding and the insurer admin dashboard, both of which benefit from a larger screen.

**PWA capabilities enabled:**
- Add to Home Screen prompt on Android
- Push notifications via Web Push API
- Offline policy view cached via service worker
- Responsive layout functional on low-cost Android devices

---

## 8. AI and ML Integration Plan

### 8.1 Premium Calculation Engine

**Model:** Gradient Boosted Regressor (`sklearn.ensemble.GradientBoostingRegressor`)

**Training data:** Synthetic dataset of 10,000 worker-zone-week records built from:
- Historical IMD rainfall data for Chennai, Mumbai, and Delhi (2018 to 2024, publicly available)
- Gig worker earnings distribution from NITI Aayog reports
- Zone-level flood frequency data from NDMA public records

**Input features:**

```python
features = [
    'zone_flood_risk_score',      # 0 to 1, derived from five-year historical disruption frequency
    'zone_heat_risk_score',       # 0 to 1, based on average summer temperature extremes
    'platform_type',              # encoded: 0 = food delivery, 1 = grocery, 2 = e-commerce
    'declared_weekly_earnings',   # Rs value provided by worker during onboarding
    'month_of_year',              # 1 to 12, captures seasonal risk variation
    'worker_tenure_weeks',        # longer tenure correlates with better risk history
    'historical_claim_rate',      # zone-level claim frequency over past 12 months
]
target = 'fair_weekly_premium_inr'
```

**Deployment:** FastAPI microservice at `/api/v1/premium/calculate`, called during onboarding and at each weekly renewal.

---

### 8.2 Fraud Detection Engine

**Model:** Isolation Forest (`sklearn.ensemble.IsolationForest`) for unsupervised anomaly detection

**Claim fingerprint — features evaluated per claim:**

```python
claim_features = [
    'worker_gps_lat_lng',               # GPS coordinates at time of claim
    'weather_reading_at_location',      # mm/hr or AQI at exact coordinates
    'platform_activity_boolean',        # whether the worker was actively delivering (mock API)
    'claim_time_vs_trigger_time_delta', # gap between automated trigger and claim receipt
    'zone_claim_rate_this_event',       # proportion of zone workers claiming — herd signal
    'worker_historical_claim_pattern',  # frequency and amount of past claims
    'duplicate_flag',                   # same worker, same event, multiple submissions
]
```

**Decision rules:**
- Isolation Forest anomaly score below -0.3: claim flagged for manual review
- `platform_activity_boolean = True` during claimed disruption window: automatic rejection
- Duplicate claim within the same event window: automatic rejection and Shield Score penalty

---

### 8.3 Predictive Risk Alerts

**Model:** Facebook Prophet for time-series forecasting on zone-level weather history

**Worker-facing use:** 24 to 48 hours before a predicted high-DCS day, the worker receives a pre-emptive alert: *"Tomorrow's forecast shows an 80% probability of heavy rain in your zone. Your GigKavacham coverage is active."*

**Insurer-facing use:** The same forecast feeds the Loss Ratio Predictor on the admin dashboard, which estimates next week's total payout liability per zone.

---

### 8.4 Earnings DNA Profiling (Phase 2.1 onward)

Workers who complete a mock OAuth connection to their delivery platform account unlock Earnings DNA:
- Analyzes 90 days of earnings history to identify working patterns including peak days, typical shift hours, and seasonal fluctuations
- Feeds personalized features into the premium model (a weekend-only worker carries different risk exposure than a six-day full-timer)
- Enables payout calculations based on actual income patterns rather than a declared weekly average

---

### 8.5 ML Pipeline Architecture

```
Synthetic Training Data
        |
Feature Engineering Service  -->  Model Training (scikit-learn, Prophet)
        |                                    |
Model Registry (joblib)          Periodic Retraining (weekly cycle)
        |
FastAPI ML Service
  |-- POST  /api/v1/premium/calculate
  |-- POST  /api/v1/fraud/validate
  |-- GET   /api/v1/forecast/zone/{zone_id}
        |
Node.js Backend API (internal consumer)
```

---

## 9. Key Differentiators

The following capabilities distinguish GigKavacham from a standard parametric insurance prototype.

**Disruption Composite Score**
No single-threshold trigger system. Five independent signals are combined with calibrated weightings, producing a composite score that is significantly more accurate than binary rain or AQI thresholds alone.

**WhatsApp Bot Interface**
Workers never need to open the web app after initial enrollment. The Twilio WhatsApp sandbox bot handles policy status queries, claim history, premium renewal, and balance checks. For the target demographic in India, WhatsApp is the real adoption channel.

**Live Zone Heat Map**
The insurer admin dashboard renders a Leaflet.js city map with delivery zones overlaid as color-coded polygons. Zones shift to red during active disruptions. Each zone displays active policy count, current DCS reading, and live payout exposure. This provides the insurer with geographic risk visibility that no existing product offers.

**Predictive Shield Alerts**
The 7-day weather forecast integration enables pre-event notifications to workers. This builds trust before disruptions occur rather than only responding after them.

**Income Sandbox**
During onboarding, before any premium is quoted, the worker is shown a personalized estimate: *"Last monsoon season, workers in your zone lost an average of Rs 3,400. GigKavacham would have cost Rs 196 over four weeks and returned Rs 3,400."* This directly addresses the affordability skepticism that prevents adoption.

**Shield Score Loyalty System**
Workers accumulate a Shield Score based on consecutive weeks covered, claim-free history, and account tenure. Score tiers (Bronze, Silver, Gold, Platinum) unlock progressive premium discounts of up to 20 percent and faster payout SLAs. This reduces adverse selection and improves retention.

**Platform Co-Pay API**
A documented B2B API endpoint enables delivery platforms such as Zomato or Swiggy to co-subsidize their workers' premiums programmatically. The Swagger UI documents the full endpoint specification. This is GigKavacham's primary go-to-market path — platform integration rather than direct-to-worker sales.

**Monsoon Mode**
The system automatically activates enhanced coverage parameters for monsoon season by city region. The DCS trigger threshold lowers, payout multipliers increase, and workers in high-risk zones receive advance notifications. This demonstrates seasonally-aware product design.

---

## 10. Tech Stack

### Frontend

```
Framework    : React 18 + Vite
Styling      : Tailwind CSS
Maps         : Leaflet.js
Charts       : Recharts
PWA          : Vite PWA Plugin + Workbox
State        : Zustand
HTTP Client  : Axios
```

### Backend

```
Runtime      : Node.js 20 + Express
Auth         : JWT + bcrypt
Scheduler    : node-cron (trigger monitor, 30-minute intervals)
Messaging    : Twilio WhatsApp API (sandbox)
Payments     : Razorpay Test Mode SDK
API Docs     : Swagger / OpenAPI 3.0
```

### ML Service

```
Language     : Python 3.11
Framework    : FastAPI
Models       : scikit-learn (GradientBoostingRegressor, IsolationForest)
Forecasting  : Facebook Prophet
Serialization: joblib
```

### Data Layer

```
Primary DB   : PostgreSQL 15 (workers, policies, claims, zones)
Cache        : Redis 7 (DCS scores, trigger states, session data)
ORM          : Prisma
```

### External APIs

```
Weather      : OpenWeatherMap API (free tier — current conditions + 7-day forecast)
AQI          : AQICN.org World Air Quality Index API (free tier)
Payments     : Razorpay Test Mode (sandbox UPI simulation)
Messaging    : Twilio WhatsApp Sandbox (free tier)
Social Feed  : Custom mock JSON service (curfew and strike simulation)
Platform API : Custom mock REST service (order index simulation)
```

### Infrastructure

```
Hosting      : Render.com (free tier — Node.js + PostgreSQL + Redis)
ML Service   : Render.com (separate Python service instance)
CI/CD        : GitHub Actions (lint and deploy on push to main)
Version Ctrl : GitHub
```

---

## 11. Development Roadmap

---

### Phase 1 — Ideation and Foundation
**Weeks 1 to 2 | Theme: Know Your Delivery Worker**

Deep problem research, solution architecture, and full documentation. No production code in this phase — only decisions, designs, and the strategic foundation.

| Task | Status |
|---|---|
| Problem research and persona definition | Done |
| Solution architecture design | Done |
| Weekly premium model design | Done |
| Parametric trigger definitions and DCS formula | Done |
| Tech stack selection and justification | Done |
| README documentation | Done |
| GitHub repository setup and CI pipeline | In Progress |
| Figma wireframes for all key screens | In Progress |
| Static React prototype with mock data | In Progress |
| 2-minute pitch video | In Progress |

**Deliverable:** This README committed to the repository root + GitHub repo link + 2-minute strategy video

---

### Phase 1.1 — Infrastructure and Static Prototype
**End of Week 2 | Theme: Build the Shell**

All screens rendered with mock data. CI/CD pipeline live. Design system locked. No live API calls — this phase validates UX and architecture before integration begins.

| Task | Status |
|---|---|
| React application scaffolded with Vite and Tailwind | In Progress |
| PostgreSQL schema designed and seeded with mock data | In Progress |
| All worker-facing screens built with static data | In Progress |
| Insurer admin dashboard shell built with static data | In Progress |
| CI/CD pipeline live via GitHub Actions to Render.com | In Progress |
| Figma design system finalised | In Progress |

**Deliverable:** Live static app URL + Figma prototype link

---

### Phase 2 — Automation and Core Protection
**Weeks 3 to 4 | Theme: Protect Your Worker**

Real APIs integrated. ML premium engine deployed. Zero-touch claim flow running end-to-end for the first time.

| Task | Status |
|---|---|
| Worker registration and onboarding flow (live) | Upcoming |
| OpenWeatherMap and AQICN API integration | Upcoming |
| DCS computation service with 30-minute cron scheduling | Upcoming |
| ML Premium Engine — FastAPI service with trained model | Upcoming |
| Insurance policy creation and management UI | Upcoming |
| Claims management interface | Upcoming |
| Razorpay test mode integration (sandbox UPI) | Upcoming |
| Twilio WhatsApp bot with basic command handling | Upcoming |
| Insurer admin dashboard — Phase 2 version | Upcoming |

**Deliverable:** Live demo URL + 2-minute demo video + executable source code

---

### Phase 2.1 — ML Hardening and Fraud Foundation
**Mid Week 4 | Theme: Make the Intelligence Real**

A focused hardening sprint to solidify all AI and ML components before Phase 3 begins.

| Task | Status |
|---|---|
| Synthetic training dataset generated (10,000 records) | Upcoming |
| GradientBoosting model trained and evaluated | Upcoming |
| Premium API endpoint benchmarked to under 200ms response time | Upcoming |
| Isolation Forest fraud model — first version deployed | Upcoming |
| Earnings DNA mock OAuth flow implemented | Upcoming |
| Prophet 7-day forecast endpoint live and tested | Upcoming |
| End-to-end claim fingerprint validation verified | Upcoming |

**Deliverable:** All ML microservices live on Render + internal benchmark and accuracy report

---

### Phase 3 — Scale, Optimise, and Polish
**Weeks 5 to 6 | Theme: Perfect for Your Worker**

Advanced features delivered, insurer-side intelligence complete, full submission package prepared.

| Task | Status |
|---|---|
| Advanced fraud detection (GPS spoofing and activity cross-check) | Upcoming |
| Zone Heat Map via Leaflet.js on insurer dashboard | Upcoming |
| Predictive Shield alerts via Prophet forecast to push notification | Upcoming |
| Shield Score loyalty tier system (Bronze through Platinum) | Upcoming |
| Income Sandbox onboarding feature | Upcoming |
| Monsoon Mode seasonal logic | Upcoming |
| Platform Co-Pay API with Swagger documentation | Upcoming |
| Loss Ratio Predictor on insurer dashboard | Upcoming |
| Coverage Calendar UI on worker dashboard | Upcoming |
| 5-minute end-to-end demo video | Upcoming |
| Final pitch deck (PDF) | Upcoming |
| Bug fixes and performance polish | Upcoming |

**Deliverable:** 5-minute demo video + final pitch deck PDF + complete source code

---

### Phase 3.1 — Final Submission and Demo Preparation
**End of Week 6 | Theme: Ship It**

| Task | Status |
|---|---|
| Full regression test across all user flows | Upcoming |
| Demo script rehearsed including live disruption simulation | Upcoming |
| Pitch deck reviewed, finalised, and exported to `/docs/pitch-deck.pdf` | Upcoming |
| README updated with final live URLs and video links | Upcoming |
| Repository cleaned — no debug logs, no hardcoded secrets | Upcoming |
| Final submission package uploaded to the hackathon portal | Upcoming |

**Deliverable:** Complete submission package — source code + demo video + pitch deck + live URL

---

## 12. Team

| Name | University |
|---|---|
| Jasmitha Lokesh | S.R.M. Institute of Science and Technology
| Dheeraj Indana | S.R.M. Institute of Science and Technology
| Sidharth Sasikumar | S.R.M. Institute of Science and Technology
| Prathamesh Nithyanandan |S.R.M. Institute of Science and Technology
| Arushi Jain | S.R.M. Institute of Science and Technology

---

## 13. Submission Checklist

### Phase 1 — Due 20 March, End of Day
- [ ] README.md committed to the root of this repository
- [ ] Repository is public and accessible via a shared link
- [ ] University name entered for each team member in Section 12
- [ ] 2-minute video uploaded and link added to the header table of this README
- [ ] GitHub repository link ready to submit to the hackathon portal

### Phase 2 — Due 4 April, End of Day
- [ ] Executable source code committed and deployable
- [ ] Live demo URL added to the header table of this README
- [ ] 2-minute demo video uploaded and link added to the header table

### Phase 3 — Due 17 April, End of Day
- [ ] 5-minute screen-capture demo video uploaded and link added to the header table
- [ ] Final pitch deck exported as PDF and committed to `/docs/pitch-deck.pdf`
- [ ] All `<!-- FILL IN -->` placeholders removed from this README

---

## Adversarial Defense and Anti-Spoofing Strategy

### The Threat Model

A coordinated fraud syndicate operates fundamentally differently from an individual bad actor.
Individual fraud is opportunistic — one worker, one false claim. A syndicate is systematic —
hundreds of workers simultaneously broadcasting fabricated GPS coordinates into a declared
disruption zone while physically stationary at home. GigKavacham's fraud architecture was
designed with this threat model in mind from the outset. GPS coordinates are treated as one
signal among many, never as ground truth.

---

### 1. Differentiating a Genuine Worker from a Spoofer

GPS spoofing changes where a device *claims* to be. It cannot change how a device *behaves*.

A delivery partner genuinely caught in a flood zone exhibits a behavioural signature that a
stationary person faking their location cannot replicate. GigKavacham's claim fingerprint
evaluates the following at the moment a claim is generated:

**Motion and sensor coherence.** A genuine worker on a delivery route shows accelerometer
and gyroscope activity consistent with road movement — vibration from travel, periodic stops,
speed variance. A spoofed device sitting at home reads as physically stationary regardless of
the GPS coordinates it broadcasts. The system cross-references GPS-claimed position against
device motion telemetry. A device reporting a flood-zone coordinate but showing zero motion
over the prior two hours is immediately flagged.

**Platform activity state.** The most reliable signal is the delivery platform's own data.
If Swiggy or Zomato's order system shows a worker completing deliveries during the claimed
disruption window, the disruption cannot have affected their income. A genuinely stranded
worker shows zero platform activity — no accepted orders, no completed trips. Platform order
feed integration is the Phase 3 upgrade path; a mock service simulates this signal in the
current prototype.

**Network and device fingerprint divergence.** GPS spoofing applications introduce
detectable artefacts. A device may broadcast coordinates placing it in T. Nagar, Chennai,
while its actual cell tower connection is in a residential suburb 12 kilometres away. The
system collects cell tower ID, IP geolocation, and Wi-Fi BSSID data alongside the GPS reading.
Divergence between these independently sourced location signals is a strong spoofing indicator
that no legitimate weather event can explain.

---

### 2. Detecting a Coordinated Fraud Ring

Individual fraud is caught by per-claim fingerprinting. A syndicate requires population-level
analysis.

**Claim velocity and spatial clustering.** In a genuine disruption, claims arrive in a
temporally distributed pattern as the cron cycle runs across the zone. A coordinated ring
produces a spike — dozens of claims arriving within seconds of the trigger firing, all from
devices pre-positioned at spoofed coordinates. The system monitors claim arrival rate per zone
per event. A spike where more than 30 percent of zone claims arrive within a 90-second window
is flagged as a potential coordinated event.

**Network diversity index.** Genuine workers in a disrupted zone are distributed across
different streets, cell towers, and network providers. A syndicate operating from a single
residential cluster will show an anomalously small number of unique network identifiers across
many claims. The system computes a network diversity score per event. Low diversity is a
syndicate signal.

**Cross-event identity graph.** Workers who appear together across multiple flagged events —
same network subnet, same timing spike, same device behaviour signature — are linked in a
fraud ring graph. A worker appearing in three or more flagged events accumulates a Ring Score
distinct from their individual claim score. This catches ring members who individually appear
borderline but collectively expose the coordinated pattern.

**Earnings-to-claim ratio anomaly.** Workers who declare low weekly earnings during
onboarding but consistently claim maximum disrupted hours on every trigger event are
statistically anomalous. The Isolation Forest model is trained to flag this behavioural
mismatch as a risk indicator independent of GPS data.

---

### 3. Handling Flagged Claims Without Penalising Honest Workers

This is the most operationally critical design decision in the fraud architecture. An
overly aggressive filter that incorrectly rejects legitimate claims destroys worker trust
faster than any syndicate can drain the liquidity pool. GigKavacham uses a tiered response
model rather than a binary approve-or-reject decision.

| Fraud Score | Tier | Response | Worker Experience |
|---|---|---|---|
| Below 0.30 | Auto-approved | Payout initiates within 5 minutes | No friction |
| 0.30 – 0.55 | Approved with monitoring | Payout proceeds; claim tagged for passive review | No difference |
| 0.55 – 0.75 | 2-hour automated review | Secondary checks run: cell tower, platform activity, network clustering. Two of three clean = auto-approved | WhatsApp: "Verifying your claim due to network conditions. You will hear from us within 2 hours." |
| Above 0.75 | Manual insurer review | Claim enters fraud queue with full fingerprint data | Shield Score unaffected until rejection confirmed |

**Shield Score protection for honest workers.** A single flagged claim that is subsequently
approved carries zero Shield Score penalty. Only confirmed fraudulent rejections are penalised.
Workers in high-risk zones who file more claims than average are protected by a zone-adjusted
expected claim rate baseline — a T. Nagar worker filing four claims in October is not
anomalous. The same rate in a low-risk zone in February is.

**The design principle.** The cost of wrongly denying a legitimate claim to a genuinely
stranded worker is higher than the cost of a delayed payout to a fraudster. GigKavacham's tiered
model ensures honest workers are protected by default, coordinated fraud is caught at the
population level, and the platform never becomes adversarial toward the people it exists to
protect.

## License

This project was developed for Guidewire DEVTrails 2026. All rights reserved by the team.

---

*Built for India's 12 million delivery partners.*
