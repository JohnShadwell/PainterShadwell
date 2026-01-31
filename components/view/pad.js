import React from 'react'
import {
  View,
  PanResponder,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native'
import Svg, { G, Path, Circle, Rect, Line } from 'react-native-svg'
import Pen from '../tools/pen'
import Point from '../tools/point'
import { RFValue } from 'react-native-responsive-fontsize'

const COLORS = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FFA500', '#FFFFFF']

export default class Pad extends React.Component {
  thicknessInterval = null

  constructor(props) {
    super(props)
    this.state = {
      tracker: 0,
      currentPoints: [],
      previousStrokes: [],
      pen: new Pen(),
      color: '#000000',
      width: 4,
      fill: 'none',
      colorSelected: false,
      thicknessSelected: false,
      fillerSelected: false,
      shapeSelected: false,
      shape: 'none',
    }

    this._panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: evt => this.onResponderGrant(evt),
      onPanResponderMove: evt => this.onResponderMove(evt),
      onPanResponderRelease: () => this.onResponderRelease(),
    })
  }

  componentWillUnmount() {
    this.stopThicknessChange()
  }

  /* ================= Drawing ================= */

  onTouch = (evt) => {
    if (this.props.enabled === false) return
    const { locationX: x, locationY: y, timestamp } = evt.nativeEvent
    const { color, width, fill, shape } = this.state

    this.setState(prev => ({
      currentPoints: [
        ...prev.currentPoints,
        { x, y, timestamp, color, width, fill, shape },
      ],
    }))
  }

  onResponderGrant = evt => this.onTouch(evt)
  onResponderMove = evt => this.onTouch(evt)

  onResponderRelease = () => {
    if (this.state.currentPoints.length < 1) return

    const points = this.state.currentPoints
    this.state.pen.addStroke(points)

    this.setState(prev => ({
      previousStrokes: [...prev.previousStrokes, points],
      currentPoints: [],
      tracker: prev.tracker + 1,
    }))
  }

  rewind = () => {
    if (this.state.currentPoints.length > 0 || this.state.previousStrokes.length < 1) return
    const strokes = [...this.state.previousStrokes]
    strokes.pop()
    this.state.pen.rewindStroke()
    this.setState(prev => ({
      previousStrokes: strokes,
      tracker: prev.tracker - 1,
    }))
  }

  clear = () => {
    this.state.pen.clear()
    this.setState({
      previousStrokes: [],
      currentPoints: [],
      tracker: 0,
    })
  }

  _onLayoutContainer = (e) => {
    this.state.pen.setOffset(e.nativeEvent.layout)
  }

  /* ================= Thickness ================= */

  changeThickness = (delta) => {
    this.setState(prev => ({
      width: Math.min(50, Math.max(1, prev.width + delta)),
    }))
  }

  startThicknessChange = (delta) => {
    this.changeThickness(delta)
    this.thicknessInterval = setInterval(() => {
      this.changeThickness(delta)
    }, 100)
  }

  stopThicknessChange = () => {
    if (this.thicknessInterval) {
      clearInterval(this.thicknessInterval)
      this.thicknessInterval = null
    }
  }

  /* ================= Live Free‑Draw Path ================= */

  getLivePath = () => {
    if (this.state.currentPoints.length < 2) return ''
    const d = this.state.pen.pointsToSvg(this.state.currentPoints)
    return this.state.fill !== 'none' ? `${d} Z` : d
  }

  /* ================= Live Shape Preview ================= */

  renderLiveShape = () => {
    const { currentPoints, shape, color, width, fill } = this.state
    if (currentPoints.length < 2 || shape === 'none') return null

    const start = currentPoints[0]
    const end = currentPoints[currentPoints.length - 1]

    if (shape === 'circle') {
      return (
        <Circle
          cx={(start.x + end.x) / 2}
          cy={start.y}
          r={Math.abs(end.x - start.x) / 2}
          fill={fill || 'none'}
          stroke={color}
          strokeWidth={width}
        />
      )
    }

    if (shape === 'square') {
      return (
        <Rect
          x={start.x}
          y={start.y}
          width={end.x - start.x}
          height={end.y - start.y}
          fill={fill || 'none'}
          stroke={color}
          strokeWidth={width}
        />
      )
    }

    if (shape === 'line') {
      return (
        <Line
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          stroke={color}
          strokeWidth={width}
        />
      )
    }

    return null
  }

  /* ================= UI Helpers ================= */

  renderColorButtons = () => (
    <View style={styles.colorContainer}>
      {COLORS.map(c => (
        <TouchableOpacity
          key={c}
          style={[styles.colorButton, { backgroundColor: c }]}
          onPress={() => this.setState({ colorSelected: false, color: c })}
        />
      ))}
    </View>
  )

  renderFillButtons = () => (
    <View style={styles.colorContainer}>
      {COLORS.map(c => (
        <TouchableOpacity
          key={c}
          style={[styles.colorButton, { backgroundColor: c }]}
          onPress={() => this.setState({ fillerSelected: false, fill: c })}
        />
      ))}
      <TouchableOpacity
        style={[styles.colorButton, { backgroundColor: '#fff', borderWidth: 1 }]}
        onPress={() => this.setState({ fillerSelected: false, fill: 'none' })}
      >
        <Text style={{ fontSize: RFValue(14) }}>No Fill</Text>
      </TouchableOpacity>
    </View>
  )

  /* ================= Render ================= */

  render() {
    const panHandlers = this.props.enabled !== false ? this._panResponder.panHandlers : {}

    return (
      <View onLayout={this._onLayoutContainer} style={styles.drawContainer}>
        <View style={styles.svgContainer} {...panHandlers}>
          <Svg style={styles.drawSurface}>
            <G>
              {/* Previous strokes */}
              {this.state.previousStrokes.map(e => {
                if (!e[0]) return null
                const shape = e[0].shape

                if (shape === 'none') {
                  const points = e.map(p => new Point(p.x, p.y, p.timestamp, p.color, p.width, p.fill))
                  return (
                    <Path
                      key={e[0].timestamp}
                      d={this.state.pen.pointsToSvg(points)}
                      stroke={e[0].color}
                      strokeWidth={e[0].width}
                      fill={e[0].fill || 'none'}
                    />
                  )
                }

                if (shape === 'circle')
                  return <Circle key={e[0].timestamp} cx={(e[0].x + e[e.length - 1].x) / 2} cy={e[0].y} r={Math.abs(e[e.length - 1].x - e[0].x) / 2} fill={e[0].fill || 'none'} stroke={e[0].color} strokeWidth={e[0].width} />

                if (shape === 'square')
                  return <Rect key={e[0].timestamp} x={e[0].x} y={e[0].y} width={e[e.length - 1].x - e[0].x} height={e[e.length - 1].y - e[0].y} fill={e[0].fill || 'none'} stroke={e[0].color} strokeWidth={e[0].width} />

                if (shape === 'line')
                  return <Line key={e[0].timestamp} x1={e[0].x} y1={e[0].y} x2={e[e.length - 1].x} y2={e[e.length - 1].y} stroke={e[0].color} strokeWidth={e[0].width} />
              })}

              {/* Live free‑draw preview */}
              {this.state.shape === 'none' && this.state.fill !== 'none' && (
                <Path d={this.getLivePath()} fill={this.state.fill} stroke="none" />
              )}
              {this.state.shape === 'none' && (
                <Path d={this.getLivePath()} stroke={this.state.color} strokeWidth={this.state.width} fill="none" />
              )}

              {/* Live shape preview */}
              {this.renderLiveShape()}
            </G>
          </Svg>
        </View>

        {/* MAIN MENU */}
        {!this.state.colorSelected && !this.state.thicknessSelected && !this.state.fillerSelected && !this.state.shapeSelected && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={this.rewind}><Text>Undo</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={this.clear}><Text>Clear</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ colorSelected: true })}><Text>Color</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ thicknessSelected: true })}><Text>Thickness</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ fillerSelected: true })}><Text>Filler</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ shapeSelected: true })}><Text>Shapes</Text></TouchableOpacity>
          </View>
        )}

        {/* COLOR */}
        {this.state.colorSelected && (
          <View style={styles.functionContainer}>
            <TouchableOpacity style={styles.exitButton} onPress={() => this.setState({ colorSelected: false })}><Text>Exit</Text></TouchableOpacity>
            {this.renderColorButtons()}
          </View>
        )}

        {/* THICKNESS */}
        {this.state.thicknessSelected && (
          <View style={styles.functionContainer}>
            <TouchableOpacity style={styles.exitButton} onPress={() => this.setState({ thicknessSelected: false })}><Text>Exit</Text></TouchableOpacity>
            <View style={styles.thicknessControls}>
              <TouchableOpacity style={styles.thicknessButton} onPressIn={() => this.startThicknessChange(-1)} onPressOut={this.stopThicknessChange}>
                <Text style={styles.thicknessButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.thicknessText}>{this.state.width}</Text>
              <TouchableOpacity style={styles.thicknessButton} onPressIn={() => this.startThicknessChange(1)} onPressOut={this.stopThicknessChange}>
                <Text style={styles.thicknessButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* FILL */}
        {this.state.fillerSelected && (
          <View style={styles.functionContainer}>
            <TouchableOpacity style={styles.exitButton} onPress={() => this.setState({ fillerSelected: false })}><Text>Exit</Text></TouchableOpacity>
            {this.renderFillButtons()}
          </View>
        )}

        {/* SHAPES */}
        {this.state.shapeSelected && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ shapeSelected: false })}><Text>Exit</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ shape: 'none' })}><Text>None</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ shape: 'circle' })}><Text>Circle</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ shape: 'square' })}><Text>Square</Text></TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => this.setState({ shape: 'line' })}><Text>Line</Text></TouchableOpacity>
          </View>
        )}
      </View>
    )
  }
}

const styles = StyleSheet.create({
  drawContainer: { flex: 1, borderWidth: 4 },
  svgContainer: { height: '70%', borderBottomWidth: 4 },
  drawSurface: { flex: 1, backgroundColor: 'white' },

  buttonContainer: {
    height: '30%',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: '#ddb892',
  },

  functionContainer: {
    height: '30%',
    backgroundColor: '#ddb892',
    padding: 10,
  },

  button: {
    height: '15%',
    width: '80%',
    backgroundColor: '#e6ccb2',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },

  exitButton: {
    height: '15%',
    width: '100%',
    backgroundColor: '#e6ccb2',
    borderBottomWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },

  thicknessControls: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    marginTop: 20,
  },

  thicknessButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e6ccb2',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },

  thicknessButtonText: {
    fontSize: RFValue(32),
    fontWeight: '300',
  },

  thicknessText: {
    fontSize: RFValue(36),
    fontWeight: '200',
  },

  colorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingVertical: 10,
  },

  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    margin: 5,
  },
})