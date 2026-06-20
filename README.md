# EcoRoute: Smart Carbon Footprint Tracker

EcoRoute is an interactive Single-Page Application (SPA) designed to help individuals—particularly city commuters—understand, measure, and systematically reduce their daily carbon footprint. 

The project is built specifically to address the core evaluation criteria for the **Google and Hack2Skills PromptWars Hackathon**: *Code Quality, Security, Efficiency, Testing, and Accessibility*.

---

## 🌟 Vertical & Persona

- **Chosen Vertical**: Urban Transportation & Commuting (embedded with household lifestyle choices).
- **Target Persona**: **Aarav Patel (28)**
  - **Background**: Software engineer living in Bangalore, India.
  - **Daily Commute**: Round trip of 20 km to a tech park.
  - **Habits**: Relies on a petrol scooter or car, keeps the AC running at home to cope with warm afternoons, and eats a mixed low-meat/poultry diet.
  - **Core Need**: A tool that estimates daily emissions, benchmarks them against regional (Indian average target) and global averages, and provides actionable, real-time mitigation options (e.g., swapping scooter commute for the Metro, reducing AC run time, transitioning diets).

---

## 🧮 Approach, Formulas, & Mathematical Assumptions

The calculation engine converts daily/yearly human activities into annual Metric Tons of CO₂ equivalent ($t \text{ CO}_2\text{e / yr}$).

### 1. Transportation
* **Logic**: Annual emissions depend on travel mode, daily distance, and working days per year (assumed to be 220 commute days for a typical office calendar).
* **Formula**:
  $$\text{Annual Commute Emissions (t CO}_2\text{e)} = \frac{\text{Daily Distance (km)} \times \text{Emission Factor (kg CO}_2\text{/km)} \times 220 \text{ working days}}{1000}$$
* **Assumptions & Emission Factors**:
  * **Petrol Car**: $0.18 \text{ kg CO}_2\text{/km}$
  * **Petrol Scooter / Bike**: $0.08 \text{ kg CO}_2\text{/km}$
  * **Electric Vehicle (EV)**: $0.05 \text{ kg CO}_2\text{/km}$ (accounted for typical India power grid charging mix)
  * **Public Metro / Bus**: $0.02 \text{ kg CO}_2\text{/km}$

### 2. Home Energy (AC Usage)
* **Logic**: Calculates carbon overhead of residential air conditioning using typical power draw and regional grid greenhouse gas (GHG) intensity.
* **Formula**:
  $$\text{Annual AC Emissions (t CO}_2\text{e)} = \frac{\text{Daily AC Hours} \times \text{Power Rating (1.2 kW)} \times \text{Grid Intensity (0.82 kg CO}_2\text{/kWh)} \times 365 \text{ days}}{1000}$$
* **Assumptions**:
  * A standard 1.5-ton 3-star split AC draws approximately $1.2 \text{ kW}$ of active power.
  * The average carbon intensity of the Indian electricity grid is estimated at $0.82 \text{ kg CO}_2\text{/kWh}$.

### 3. Diet
* **Logic**: Converts daily dietary habits into annual footprint metrics based on greenhouse gas intensities associated with food production, logistics, and processing.
* **Formula**:
  $$\text{Annual Diet Emissions (t CO}_2\text{e)} = \frac{\text{Daily Diet Emission Factor (kg CO}_2\text{e/day)} \times 365 \text{ days}}{1000}$$
* **Emission Factors**:
  * **Heavy Meat Eater** (Regular beef/pork): $2.5 \text{ kg CO}_2\text{e/day}$
  * **Low Meat / Flexitarian** (Poultry, fish, mixed veg): $1.7 \text{ kg CO}_2\text{e/day}$
  * **Vegetarian** (Dairy products, no meat): $1.2 \text{ kg CO}_2\text{e/day}$
  * **Vegan** (Strictly plant-based): $0.9 \text{ kg CO}_2\text{e/day}$

---

## ⚙️ How the Solution Works

```mermaid
graph TD
    A[Welcome Screen & Target Persona] -->|Start Calculation| B[Commute Habits Form]
    B -->|Next Step| C[Cooling / AC Usage Slider]
    C -->|Next Step| D[Dietary Lifestyle Option]
    D -->|Calculate Impact| E[Personalized Dashboard]
    E -->|Interactive Visualization| F[Donut Breakdown SVG & Benchmark Bars]
    E -->|Live Pledge Adjustments| G[Dynamic Mitigation Savings Engine]
    E -->|CLI / UI Test suite| H[Test Runner Modal]
```

1. **Step-by-Step Questionnaire**: User progress is guided by a wizard flow, navigating commute type, distance, cooling habits, and dietary choices.
2. **Personalized Analysis Dashboard**:
   * **Donut Chart**: Beautifully maps out carbon slice contribution (Commute, AC, and Diet) dynamically.
   * **Benchmarks**: Compares user results against the India average target ($1.9 \text{ tons/year}$) and global average ($4.7 \text{ tons/year}$).
3. **Dynamic Mitigation Engine**: Generates context-aware pledges (e.g., if you drive a petrol car, it suggests public transport; if you eat meat, it proposes meat-free days). Users toggle checkboxes to calculate potential savings in real-time.
4. **Theme Customizer**: Premium light and dark mode toggles with automatic persistence via `localStorage`.

---

## 🛠️ Premium Upgrades for Hackathon Evaluation

### 📁 Code Quality (Structure, Readability, Maintainability)
* Clean separation between mathematical engine code and browser interaction code.
* Global objects and DOM selectors are cached on startup into an `el` configuration map for superior code organization and execution speed.
* Integrated modular Node compatibility exports (`module.exports`) to bridge the web environment and command-line test runner.

### 🔒 Security (Safe & Responsible Implementation)
* **XSS Defeated**: Replaced all dynamic string injection templates (`innerHTML`) with safe, native DOM APIs (`createElement` and `textContent`).
* **Input Boundaries**: Enforced strict validation and sanitize triggers (e.g., preventing distance inputs outside the $0\text{-}200 \text{ km}$ range or negative hours) directly inside events.

### ⚡ Efficiency (Optimal Resource Usage)
* Avoided redundant layout queries by implementing DOM caching.
* Used HSL-based CSS values for transition properties, enabling smooth animations without causing layout reflows.

### 🧪 Accessibility (Inclusive Design)
* **Accessibility Tree Masking**: Applied the HTML `inert` attribute to inactive slides, making sure hidden elements cannot receive tab-focus or confuse screen readers.
* **Semantic Aria Relationships**: Linked forms and explanatory paragraphs using `aria-describedby` selectors.
* **WCAG AA Color Palette**: Tailored colors for both dark/light mode themes, keeping contrast ratios highly readable.

---

## 🧪 Testing & Execution

The application incorporates a dual-testing strategy:

### 1. Run Tests via CLI (Node.js)
Execute the unit tests in your local terminal environment:
```bash
node test.js
```
The test suite validates commute factors, boundaries, AC hourly consumption, and the lifestyle aggregator.

### 2. Run Tests in Web Browser
Open the app, scroll to the footer, and click **"Run Suite Tests & Specs"** to execute the tests in the modal interface.
