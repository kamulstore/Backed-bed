# Packed Bed Pressure Drop Simulator (Ergun Equation)

An interactive, mobile-friendly web simulation built for **Chemical Separation Processes 1** to calculate pressure drop ($\Delta P$) and classify flow regimes across a packed bed column using the **Ergun Equation**.

## Features
- **Live Ergun Equation Calculation:** Computes total pressure drop ($\Delta P$), pressure gradient ($\Delta P/L$), viscous term, and inertial term in real time.
- **Flow Regime Classification:** Automatically determines **Laminar** ($Re_p < 10$), **Transitional** ($10 \le Re_p \le 1000$), or **Turbulent** ($Re_p > 1000$) flow.
- **Interactive Packed Column Animation:** Visualizes packing density, particle size, pressure gradient, and fluid flow velocity.
- **Dynamic $\Delta P$ vs. $u_0$ Plot:** Displays the pressure drop curve and highlights the current operating point.
- **Mobile Ready:** Designed with responsive touch controls so it runs smoothly on phones and can be hosted directly via **GitHub Pages**.

## Governing Equations

$$\frac{\Delta P}{L} = 150 \frac{(1 - \varepsilon)^2}{\varepsilon^3} \frac{\mu \, u_0}{(\phi \, d_p)^2} + 1.75 \frac{1 - \varepsilon}{\varepsilon^3} \frac{\rho \, u_0^2}{\phi \, d_p}$$

$$Re_p = \frac{\rho \, u_0 \, d_p}{\mu \, (1 - \varepsilon)}$$

## How to Host on GitHub Pages (Run on Mobile)
1. Create a new repository on [GitHub](https://github.com) (e.g., `packed-bed-simulator`).
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository.
3. Go to **Settings -> Pages**, select the `main` branch and `/ (root)` folder, and click **Save**.
4. Open the generated `https://<your-username>.github.io/packed-bed-simulator/` link on your phone and tap **Add to Home Screen**.
