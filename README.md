# EcoRoute: Personalized Carbon Footprint Tracker

EcoRoute is an interactive Single-Page Application (SPA) designed to help individuals—particularly city commuters—understand, measure, and systematically reduce their daily carbon footprint.

## 🌟 Vertical & Persona

- **Vertical**: Urban Transportation & Commuting (with lifestyle context).
- **Target Persona**: **Aarav Patel**
  - **Background**: 28-year-old software engineer living in Bangalore, India.
  - **Commute**: Travels 20 km daily to an IT park.
  - **Habits**: Relies on a petrol scooter or car, frequently uses air conditioning (AC) at home to cope with warm afternoons, and eats a mixed diet.
  - **Core Need**: A tool that estimates his emissions, benchmarks them against regional targets, and provides realistic tips like switching to the Metro or planning remote work days.

---

## 🧮 Logic, Formulas, & Assumptions

The carbon footprint calculation is based on average emission factors per unit of activity:

### 1. Transportation
- **Formula**: $\text{Daily Commute Distance (km)} \times \text{Emission Factor (kg CO}_2\text{/km)} \times 220 \text{ (working days/year)} \div 1000 = \text{Annual Metric Tons of CO}_2$
- **Emission Factors**:
  - Petrol Car: $0.18 \text{ kg CO}_2\text{/km}$
  - Petrol Scooter/Bike: $0.08 \text{ kg CO}_2\text{/km}$
  - Electric Vehicle (EV): $0.05 \text{ kg CO}_2\text{/km}$ (based on grid-charged energy)
  - Public Transport (Metro/Bus): $0.02 \text{ kg CO}_2\text{/km}$

### 2. Home Energy (AC Usage)
- **Formula**: $\text{Daily AC hours} \times \text{AC Power Rating (1.2 kW)} \times \text{Grid Intensity (0.82 kg CO}_2\text{/kWh)} \times 365 \text{ days} \div 1000 = \text{Annual Metric Tons of CO}_2$
- **Assumption**: A standard 1.5-ton 3-star AC draws approximately $1.2 \text{ kW}$. Grid carbon intensity for India is estimated at $0.82 \text{ kg CO}_2\text{/kWh}$.

### 3. Diet
- **Formula**: $\text{Daily Diet Emission (kg CO}_2\text{)} \times 365 \text{ days} \div 1000 = \text{Annual Metric Tons of CO}_2$
- **Emission Factors**:
  - Heavy Meat Eater: $2.5 \text{ kg CO}_2\text{/day}$
  - Low Meat / Flexitarian: $1.7 \text{ kg CO}_2\text{/day}$
  - Vegetarian: $1.2 \text{ kg CO}_2\text{/day}$
  - Vegan: $0.9 \text{ kg CO}_2\text{/day}$

---

## 🛠️ High-Level Architecture & User Flow

```mermaid
graph TD
    A[Welcome Screen / Hero] --> B[Interactive Questionnaire]
    B --> C[Calculation Engine]
    C --> D[Personalized Results Dashboard]
    D --> E[Benchmark Comparison / Charts]
    D --> F[Actionable Carbon Reduction Steps]
    D --> G[Interactive Unit Tests Dashboard]
```

1. **Questionnaire**: Simple form steps gathering daily commute details, diet choice, and AC usage.
2. **Dashboard**: Generates a card-based summary, beautiful charts comparing the user to the Indian average target ($1.9 \text{ tons/year}$) and global average ($4.7 \text{ tons/year}$).
3. **Recommendations**: Dynamically updates actions based on inputs (e.g., suggesting a metro card if commuting by car/scooter, or vegetarian days if a meat-eater).

---

## 🧪 Running the Unit Tests

A comprehensive suite of unit tests validates the emission calculations. These can be run in two ways:
1. **Interactive UI**: Open the web application and click the **"Run Unit Tests"** button at the footer to see details directly in the interface.
2. **Browser Console**: Open your browser's Developer Tools (F12) to view detailed test logs.
