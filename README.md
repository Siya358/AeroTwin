# AeroTwin – Research References and Methodological Foundation

## 1. Overview

AeroTwin is a Physics-Informed Neural Network (PINN)-based prototype for studying three-dimensional transient heat distribution.

The project uses established research in physics-informed machine learning, partial differential equations (PDEs), and heat-transfer modelling as its theoretical foundation.

This document records the research references relevant to the current implementation and identifies how each reference supports the project methodology.
## Research Foundation

AeroTwin is based on established Physics-Informed Neural Network (PINN) methods and three-dimensional heat-transfer equations. The implementation uses PyTorch automatic differentiation to incorporate physical constraints into neural network training.

## 2. Research References

### Reference [1]: Foundational PINN Architecture

**M. Raissi, P. Perdikaris, and G. E. Karniadakis (2019).**

"Physics-informed neural networks: A deep learning framework for solving forward and inverse problems involving nonlinear partial differential equations."

*Journal of Computational Physics*, Volume 378, pp. 686–707.

DOI: https://doi.org/10.1016/j.jcp.2018.10.045

**Relevance to AeroTwin:**
- Provides the foundational PINN methodology.
- Explains how physical laws can be incorporated into neural-network training.
- Supports the use of PDE residuals as part of the training objective.
- Provides the theoretical basis for automatic differentiation and physics-based loss functions.

### Reference [2]: Physics-Informed Machine Learning

**G. E. Karniadakis et al. (2021).**

"Physics-informed machine learning."

*Nature Reviews Physics*, Volume 3, pp. 422–440.

DOI: https://doi.org/10.1038/s42254-021-00314-5

**Relevance to AeroTwin:**
- Reviews the integration of physical knowledge and machine learning.
- Discusses forward and inverse scientific problems.
- Explains the benefits and limitations of physics-informed approaches.
- Supports the motivation for using physics-based learning in engineering applications.

### Reference [3]: Turbine Blade Temperature Prediction

**J. Mai et al. (2024).**

"Two-dimensional temperature field inversion of turbine blade based on physics-informed neural networks."

*Physics of Fluids*, Volume 36, Article 037114.

DOI: https://doi.org/10.1063/5.0190429

**Relevance to AeroTwin:**
- Directly investigates PINNs for turbine blade temperature-field reconstruction.
- Provides an application-level reference for thermal analysis of turbine blades.
- Helps establish the relevance of PINNs to aerospace thermal engineering.

**Difference from AeroTwin:** This paper investigates a two-dimensional turbine blade problem, whereas the current AeroTwin prototype uses a synthetic three-dimensional heat-equation benchmark.

### Reference [4]: Advanced Turbine Blade Thermal Reconstruction

**L. Qin, C. Wang, and Q. Liang (2026).**

"Fusing physics and sparse data: A hybrid physics-informed neural networks approach for turbine blade temperature field reconstruction."

*International Journal of Thermal Sciences*, Volume 227, Article 110908.

DOI: https://doi.org/10.1016/j.ijthermalsci.2026.110908

**Relevance to AeroTwin:**
- Investigates turbine blade temperature-field reconstruction using physics-informed learning and sparse data.
- Discusses complex geometry and incomplete boundary conditions.
- Provides useful research direction for future improvements to AeroTwin.

**Difference from AeroTwin:** The published approach includes more advanced geometry and data-handling methods that are not yet implemented in the current prototype.

## 3. Connection Between Literature and Implementation

| AeroTwin component | Supporting reference |
|---|---|
| Physics-Informed Neural Network methodology | [1], [2] |
| PDE-based training objective | [1] |
| Automatic differentiation for physical derivatives | [1] |
| Physics-based engineering applications | [2] |
| Turbine blade thermal application | [3], [4] |
| Future development involving complex geometry and sparse data | [4] |

## 4. Current Mathematical Foundation

The current prototype uses the three-dimensional transient heat equation:

\[
\frac{\partial u}{\partial t}
=
\alpha\left(
\frac{\partial^2u}{\partial x^2}
+
\frac{\partial^2u}{\partial y^2}
+
\frac{\partial^2u}{\partial z^2}
\right)
\]

Where:

- \(u\) represents normalized temperature.
- \(t\) represents time.
- \(x,y,z\) represent spatial coordinates.
- \(\alpha\) represents thermal diffusivity.

The neural network receives four inputs:

\[
(x,y,z,t)
\]

It predicts normalized temperature, which is converted into physical temperature using:

\[
T=300+100u
\]

The training objective incorporates three components:

1. Physics loss – minimizes the heat-equation residual.
2. Boundary loss – enforces the prescribed boundary temperature.
3. Initial-condition loss – enforces the analytical initial temperature distribution.

The current implementation uses PyTorch automatic differentiation to calculate the required derivatives.

## 5. Research Scope and Limitations

The current AeroTwin implementation is a synthetic analytical benchmark using a three-dimensional unit-cube domain.

It is intended to demonstrate the PINN methodology and evaluate the network against an analytical heat-equation solution.

The current prototype does not yet represent a fully validated real turbine blade simulation.

The following remain future development areas:

- Realistic turbine blade geometry.
- Material-specific thermal properties.
- Realistic thermal boundary conditions.
- Experimental or simulation-based reference datasets.
- Validation on an actual turbine blade geometry.

## 6. Purpose of This Document

This document provides a traceable record of the scientific literature supporting AeroTwin.

The references are intended to support the project's theoretical background, methodology explanation, literature review, and future development.

All references should be checked against their original publications before being used in a formal research paper.

---

**Project:** AeroTwin  
**Research Area:** Scientific Machine Learning and Thermal Simulation  
**Primary Method:** Physics-Informed Neural Networks  
**Implementation Framework:** Python and PyTorch