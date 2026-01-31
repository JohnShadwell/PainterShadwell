# Painting App

## Running the Application

You can run this app instantly using **Expo Snack**—no local setup required:

1. Open this link in your browser: [Expo Snack Link](https://snack.expo.dev/@johnshadwell/paintershadwell)  
2. Download the **Expo Go** app on your phone (iOS or Android).  
3. Scan the QR code on the Snack page or click "Open in Expo Go".  
4. The app will run directly on your device.

> **Alternative:** You can run the project locally by cloning the repository, installing dependencies, and starting the Expo development server, but this is **not recommended** as I have personally encountered issues with environment or dependency mismatches.

---

## Overview

The Painting App is a mobile drawing application that allows users to create freehand drawings or basic shapes on a touch screen. Users can customize stroke color, thickness, fill, and select shapes like circles, squares, and lines to create detailed drawings.

---

## Features

- Freehand drawing with adjustable pen thickness and color  
- Undo (rewind last stroke) and clear functionality  
- Fill shapes with color or leave them transparent  
- Draw basic shapes: Circle, Square, Line  
- Responsive interface optimized for touch input  
- Interactive menus to select color, thickness, fill, and shape  

---

## Technology Stack

- **Framework:** React Native  
- **Platform:** Expo  
- **Languages:** JavaScript  
- **Libraries / Dependencies:**  
  - `react-native-svg` for rendering strokes and shapes  
  - `react-native-responsive-fontsize` for adaptive UI  
  - `PanResponder` from React Native for touch input  
  - Custom `Pen` and `Point` classes to manage stroke logic  

---

## Implementation Details

- Uses `PanResponder` to track touch input and convert it into drawable points.  
- Stores strokes as arrays of points with color, thickness, fill, and shape data.  
- Supports freehand drawing and shape-based drawing, with live previews while drawing.  
- Provides interactive menus to select color, thickness, fill options, and shapes.  
- Undo feature removes the last stroke, and the clear feature resets the canvas.  
- Rendered with `react-native-svg`, including `<Path>`, `<Circle>`, `<Rect>`, and `<Line>` elements.  
- Thickness changes are animated using intervals for smooth adjustments.  

---

## Learning Outcomes

- Gained experience handling touch input with `PanResponder` in React Native  
- Learned to dynamically render SVG elements for complex user-generated drawings  
- Developed interactive UI for tool selection (color, thickness, fill, shape)  
- Implemented undo and clear functionality for maintaining drawing state  
- Practiced structuring a responsive mobile app with multiple interactive components  

---

## Future Improvements

- Add support for saving drawings to the device or sharing them online  
- Include additional brushes and texture effects  
- Implement multi-touch gestures (e.g., pinch to zoom, rotate shapes)  
- Add layers for more advanced drawing functionality  
- Include an option to export drawings as PNG or SVG files  

---

## Portfolio Context

This project demonstrates my ability to build interactive mobile applications with complex user input and dynamic rendering. It highlights my skills in React Native, touch input handling, SVG rendering, and responsive UI design, making it a strong showcase for drawing or creative mobile apps.
