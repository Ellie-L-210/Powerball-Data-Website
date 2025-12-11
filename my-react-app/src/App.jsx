import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [numberFrequencies, setNumberFrequencies] = useState({})
  const [powerballFrequencies, setPowerballFrequencies] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/Lottery_Powerball_Winning_Numbers__Beginning_2010.csv')
      .then(response => response.text())
      .then(data => {
        const lines = data.split('\n').filter(line => line.trim())
        const mainNumbers = {}
        const powerballNumbers = {}
        
        // Skip header line
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i]
          if (!line.trim()) continue
          
          const parts = line.split(',')
          if (parts.length < 2) continue
          
          const winningNumbers = parts[1].trim().split(/\s+/)
          
          // Count main numbers (first 5 numbers)
          for (let j = 0; j < 5 && j < winningNumbers.length; j++) {
            const num = parseInt(winningNumbers[j])
            if (!isNaN(num)) {
              mainNumbers[num] = (mainNumbers[num] || 0) + 1
            }
          }
          
          // Count powerball (last number)
          if (winningNumbers.length > 5) {
            const powerball = parseInt(winningNumbers[5])
            if (!isNaN(powerball)) {
              powerballNumbers[powerball] = (powerballNumbers[powerball] || 0) + 1
            }
          }
        }
        
        setNumberFrequencies(mainNumbers)
        setPowerballFrequencies(powerballNumbers)
        setLoading(false)
      })
      .catch(error => {
        console.error('Error loading CSV:', error)
        setLoading(false)
      })
  }, [])

  const getMaxFrequency = (freqObj) => {
    return Math.max(...Object.values(freqObj), 1)
  }

  const getTopNumbers = (freqObj, count = 5) => {
    return Object.entries(freqObj)
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([num, freq]) => ({ number: parseInt(num), frequency: freq }))
  }

  const getBottomNumbers = (freqObj, count = 5) => {
    return Object.entries(freqObj)
      .filter(([_, freq]) => freq > 0)
      .sort((a, b) => a[1] - b[1])
      .slice(0, count)
      .map(([num, freq]) => ({ number: parseInt(num), frequency: freq }))
  }

  const getAverageFrequency = (freqObj, totalNumbers) => {
    const values = Object.values(freqObj)
    const totalFrequency = values.reduce((a, b) => a + b, 0)
    return totalNumbers > 0 ? (totalFrequency / totalNumbers).toFixed(1) : 0
  }

  const renderBarChart = (frequencies, title, maxNumber) => {
    const maxFreq = getMaxFrequency(frequencies)
    const chartHeight = 400
    const barWidth = maxNumber > 26 ? 14 : 18
    const barSpacing = maxNumber > 26 ? 4 : 3
    const chartWidth = (barWidth + barSpacing) * maxNumber
    const xAxisLabel = maxNumber === 26 ? "Powerball Number" : "Main Number"

    return (
      <div style={{ marginBottom: '60px', overflowX: 'auto', padding: '20px' }}>
        <h2 style={{ marginBottom: '20px', color: '#fff' }}>{title}</h2>
        <div style={{ display: 'inline-block', minWidth: '100%' }}>
          <svg width={chartWidth + 150} height={chartHeight + 150} style={{ overflow: 'visible' }}>
            {/* Y-axis */}
            <line x1={80} y1={50} x2={80} y2={chartHeight + 50} stroke="#333" strokeWidth="2" />
            {/* X-axis */}
            <line x1={80} y1={chartHeight + 50} x2={chartWidth + 80} y2={chartHeight + 50} stroke="#333" strokeWidth="2" />
            
            {/* Y-axis label */}
            <text
              x={30}
              y={chartHeight / 2 + 50}
              textAnchor="middle"
              fontSize="14"
              fill="#fff"
              transform={`rotate(-90, 30, ${chartHeight / 2 + 50})`}
            >
              Frequency of Number Being Part of a Winning Ticket
            </text>
            
            {/* X-axis label */}
            <text
              x={chartWidth / 2 + 80}
              y={chartHeight + 90}
              textAnchor="middle"
              fontSize="14"
              fill="#fff"
            >
              {xAxisLabel}
            </text>
            
            {/* Y-axis labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const value = Math.round(maxFreq * ratio)
              const y = chartHeight + 50 - (chartHeight * ratio)
              return (
                <g key={ratio}>
                  <line x1={75} y1={y} x2={80} y2={y} stroke="#666" strokeWidth="1" />
                  <text x={70} y={y + 5} textAnchor="end" fontSize="12" fill="#fff">
                    {value}
                  </text>
                </g>
              )
            })}
            
            {/* Bars */}
            {Array.from({ length: maxNumber }, (_, i) => {
              const number = i + 1
              const frequency = frequencies[number] || 0
              const barHeight = (frequency / maxFreq) * chartHeight
              const x = 80 + i * (barWidth + barSpacing)
              const y = chartHeight + 50 - barHeight
              
              return (
                <g key={number}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill={frequency > 0 ? "#4a90e2" : "#e0e0e0"}
                    stroke={frequency > 0 ? "#2c5aa0" : "#ccc"}
                    strokeWidth="1"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 65}
                    textAnchor="middle"
                    fontSize={maxNumber > 26 ? "9" : "11"}
                    fill="#fff"
                  >
                    {number}
                  </text>
                  {frequency > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize={maxNumber > 26 ? "8" : "10"}
                      fill="#fff"
                      fontWeight="bold"
                    >
                      {frequency}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
        {maxNumber > 26 && (
          <p style={{ fontSize: '12px', color: '#fff', marginTop: '10px' }}>
            Numbers 1-{maxNumber} shown. Hover or scroll to see all.
          </p>
        )}
      </div>
    )
  }

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center', color: '#fff' }}>Loading lottery data...</div>
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ textAlign: 'center', color: '#fff' }}>Powerball Winning Numbers Analysis</h1>
      <p style={{ textAlign: 'center', color: '#fff', marginBottom: '30px' }}>
        Frequency of numbers drawn from 2010 to present
      </p>
      
      {renderBarChart(numberFrequencies, 'Main Numbers (1-69)', 69)}
      {renderBarChart(powerballFrequencies, 'Powerball Numbers (1-26)', 26)}
      
      <div style={{ 
        marginTop: '60px', 
        padding: '30px', 
        backgroundColor: 'rgba(255, 255, 255, 0.1)', 
        borderRadius: '8px',
        maxWidth: '800px',
        marginLeft: 'auto',
        marginRight: 'auto'
      }}>
        <h3 style={{ color: '#fff', marginBottom: '20px', marginTop: '0', textAlign: 'center' }}>
          Why Two Bar Graphs?
        </h3>
        <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '20px', marginTop: '0' }}>
          Powerball uses two separate number pools for each drawing:
        </p>
        <ul style={{ color: '#fff', lineHeight: '1.8', fontSize: '14px', textAlign: 'left', paddingLeft: '20px', marginBottom: '20px', marginTop: '0' }}>
          <li style={{ marginBottom: '10px' }}><strong>Main Numbers (first graph):</strong> Five numbers are drawn from a pool of 1-69. These are the primary winning numbers.</li>
          <li style={{ marginBottom: '0' }}><strong>Powerball Number (second graph):</strong> One additional number is drawn from a separate pool of 1-26. This is the Powerball number that can multiply winnings.</li>
        </ul>
        <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginTop: '0', marginBottom: '0' }}>
          Because these numbers come from different ranges and serve different roles in the game, they are displayed in separate graphs to make it easier to analyze the frequency patterns of each number pool independently.
        </p>
      </div>

      <div style={{ 
        marginTop: '60px', 
        padding: '30px', 
        backgroundColor: 'rgba(255, 255, 255, 0.1)', 
        borderRadius: '8px',
        maxWidth: '800px',
        marginLeft: 'auto',
        marginRight: 'auto'
      }}>
        <h3 style={{ color: '#fff', marginBottom: '20px', marginTop: '0', textAlign: 'center' }}>
          Key Insights
        </h3>
        
        <div style={{ marginBottom: '25px' }}>
          <h4 style={{ color: '#fff', marginBottom: '12px', marginTop: '0', fontSize: '16px' }}>
            Main Numbers (1-69)
          </h4>
          <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '8px', marginTop: '0' }}>
            <strong>Most Common:</strong> {getTopNumbers(numberFrequencies, 5).map(n => `${n.number} (${n.frequency} times)`).join(', ')}
          </p>
          <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '8px', marginTop: '0' }}>
            <strong>Least Common:</strong> {getBottomNumbers(numberFrequencies, 5).map(n => `${n.number} (${n.frequency} times)`).join(', ')}
          </p>
          <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '0', marginTop: '0' }}>
            <strong>Average:</strong> {getAverageFrequency(numberFrequencies, 69)} times per number
          </p>
        </div>

        <div>
          <h4 style={{ color: '#fff', marginBottom: '12px', marginTop: '0', fontSize: '16px' }}>
            Powerball Numbers (1-26)
          </h4>
          <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '8px', marginTop: '0' }}>
            <strong>Most Common:</strong> {getTopNumbers(powerballFrequencies, 5).map(n => `${n.number} (${n.frequency} times)`).join(', ')}
          </p>
          <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '8px', marginTop: '0' }}>
            <strong>Least Common:</strong> {getBottomNumbers(powerballFrequencies, 5).map(n => `${n.number} (${n.frequency} times)`).join(', ')}
          </p>
          <p style={{ color: '#fff', lineHeight: '1.6', fontSize: '14px', textAlign: 'left', marginBottom: '0', marginTop: '0' }}>
            <strong>Average:</strong> {getAverageFrequency(powerballFrequencies, 26)} times per number
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
