# AeroTwin – Literature Review

## 1. Introduction

Physics-Informed Neural Networks (PINNs) combine deep learning with governing physical equations to approximate solutions to partial differential equations (PDEs).

AeroTwin explores the application of PINNs to three-dimensional thermal simulation, with the long-term objective of modelling turbine blade temperature distributions.

## 2. Research Paper Review

### Paper 1: 3D Anisotropic Heat Conduction Using PINNs

**Title:** Deep Learning Method Based on Physics-Informed Neural Network for 3D Anisotropic Steady-State Heat Conduction Problems

**Year:** 2023

**Source:** Mathematics, MDPI

**Key research area:**
- Three-dimensional heat conduction
- Physics-informed neural networks
- Boundary conditions
- Numerical validation

**Relevance to AeroTwin:**

This paper provides methodological references for implementing physics-based loss functions and thermal modelling. AeroTwin currently uses a transient heat equation rather than a steady-state formulation.

**Reference:**
https://www.mdpi.com/2227-7390/11/19/4049

### Paper 2: Physics-Informed Deep Learning

**Title:** Physics Informed Deep Learning (Part I): Data-driven Solutions of Nonlinear Partial Differential Equations

**Authors:** Raissi, Perdikaris and Karniadakis

**Year:** 2017

**Key research area:**
- Physics-informed learning
- Partial differential equations
- Automatic differentiation
- Neural network optimization

**Relevance to AeroTwin:**

This research provides a theoretical foundation for constructing PDE residual losses and incorporating physical constraints into neural network training.

**Reference:**
https://arxiv.org/abs/1711.10561

## 3. Research Gap and Project Scope

The current AeroTwin implementation focuses on a synthetic three-dimensional transient heat conduction problem.

Future development will investigate:
- Realistic turbine blade geometry
- Material-specific thermal properties
- Industrial boundary conditions
- Comparison with numerical simulation results

## 4. Conclusion

The reviewed literature provides a foundation for developing and validating physics-informed thermal models. Future work will focus on extending the current synthetic implementation toward realistic turbine blade applications.
