# Create Windows ICO file from SVG
Write-Host "Creating Windows icon file..." -ForegroundColor Green

# First, let's create a simple PNG version that we can convert to ICO
$svgContent = @"
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="wolfGradient" cx="0.5" cy="0.3" r="0.7">
      <stop offset="0%" style="stop-color:#00d4ff;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#0099cc;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#006699;stop-opacity:1" />
    </radialGradient>
    <linearGradient id="eyeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#ff6b35;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#ff4444;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Black background circle for better icon visibility -->
  <circle cx="128" cy="128" r="120" fill="#1a1a1a" stroke="#00d4ff" stroke-width="4"/>
  
  <!-- Wolf head outline -->
  <path d="M128 38 
           C89 38 64 64 64 89
           C64 102 51 115 38 128
           C38 140 51 153 64 140
           C64 166 76 192 102 204
           C115 217 140 217 153 204
           C179 192 191 166 191 140
           C204 153 217 140 217 128
           C204 115 191 102 191 89
           C191 64 166 38 128 38 Z" 
        fill="url(#wolfGradient)" 
        stroke="#00d4ff" 
        stroke-width="3"/>
  
  <!-- Wolf ears -->
  <path d="M89 51 L76 26 L102 38 Z" fill="url(#wolfGradient)" stroke="#00d4ff" stroke-width="2"/>
  <path d="M166 51 L179 26 L153 38 Z" fill="url(#wolfGradient)" stroke="#00d4ff" stroke-width="2"/>
  
  <!-- Inner ear -->
  <ellipse cx="84" cy="46" rx="8" ry="5" fill="#ff6b35"/>
  <ellipse cx="171" cy="46" rx="8" ry="5" fill="#ff6b35"/>
  
  <!-- Eyes with glow effect -->
  <circle cx="102" cy="89" r="10" fill="url(#eyeGlow)"/>
  <circle cx="153" cy="89" r="10" fill="url(#eyeGlow)"/>
  
  <!-- Eye highlights -->
  <circle cx="105" cy="84" r="4" fill="#ffffff" opacity="0.8"/>
  <circle cx="156" cy="84" r="4" fill="#ffffff" opacity="0.8"/>
  
  <!-- Nose -->
  <path d="M128 115 L120 128 L135 128 Z" fill="#1a1a1a"/>
  
  <!-- Mouth -->
  <path d="M115 140 Q128 153 140 140" stroke="#1a1a1a" stroke-width="4" fill="none" stroke-linecap="round"/>
  
  <!-- Tech elements -->
  <rect x="51" y="64" width="20" height="5" fill="#00d4ff" opacity="0.7"/>
  <rect x="184" y="64" width="20" height="5" fill="#00d4ff" opacity="0.7"/>
  
  <!-- Geometric accent -->
  <polygon points="128,191 115,217 140,217" fill="#ff6b35" opacity="0.8"/>
</svg>
"@

$svgContent | Out-File -FilePath "assets\icon-256.svg" -Encoding UTF8

Write-Host "SVG icon created. Now creating ICO file..." -ForegroundColor Yellow

# For Windows ICO creation, we'll use a simpler approach
# Create a base64 encoded ICO content (this is a simple 32x32 icon)
$icoBase64 = @"
AAABAAEAICAAAAEAIACoEAAAFgAAACgAAAAgAAAAQAAAAAEAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI////AP///wD///8A////AP///wD///8A////AP///wD///8A0dHRCOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ0dHRCP///wD///8A////AP///wD///8A////AP///wDR0dEI6OjoUPf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo9/f36Pf39+j39/fo6OjoUNHR0Qj///8A////AP///wD///8A////AP///wDR0dEI6OjoUPf39+j///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCP///wD///8A////AP///wD///8A0dHRCOjo6FD39/fo////////////////////////////////////////////AAAAAP//AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA////////////9/f36Ojo6FDR0dEI////AP///wD///8A////ANHR0Qjo6OhQ9/f36P///////////////////////////wAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD///////////////////////////f39+jo6OhQ0dHRCP///wD///8A////ANHR0Qjo6OhQ9/f36P//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP//////////////////////9/f36Ojo6FDR0dEI////AP///wDR0dEI6OjoUPf39+j//////////////////////wAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ0dHRCP///wDR0dEI6OjoUPf39+j//////////////////////wAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ0dHRCNHR0Qjo6OhQ9/f36P//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ0dHRCOjo6FD39/fo///////////////////////AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//////////////////////9/f36Ojo6FDo6OhQ9/f36P//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j/////////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA/////////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////wAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA///////////////////////39/fo6OjoUOjo6FD39/fo///////////////////////AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//////////////////////9/f36Ojo6FD39/fo///////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////wAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA///////////////////////39/fo6OjoUOjo6FD39/fo///////////////////////AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//////////////////////9/f36Ojo6FDo6OhQ9/f36P//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j////////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA/////////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j//////////////////////wAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA///////////////////////39/fo6OjoUOjo6FD39/fo///////////////////////AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//////////////////////9/f36Ojo6FD39/fo///////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA//////////////////////f39+jo6OhQ6OjoUPf39+j////////////////////////////////AAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAAD//gAA//4AAP/+AAD//gAA//4AAP/+AAD//gAA////////////////////////////////9/f36Ojo6FDo6OhQ9/f36P///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ6OjoUPf39+j///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCOjo6FD39/fo////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////9/f36Ojo6FDR0dEI////ANHR0Qjo6OhQ9/f36P///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCP///wD///8A0dHRCOjo6FD39/fo/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCP///wD///8A////ANHR0Qjo6OhQ9/f36P///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCP///wD///8A////AP///wDR0dEI6OjoUPf39+j/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////9/f36Ojo6FDR0dEI////AP///wD///8A////AP///wDR0dEI6OjoUPf39+j////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCP///wD///8A////AP///wD///8A////ANHR0Qjo6OhQ9/f36P/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////f39+jo6OhQ0dHRCP///wD///8A////AP///wD///8A////AP///wDR0dEI6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ6OjoUOjo6FDo6OhQ0dHRCP///wD///8A////AP///wD///8A////AP///wDR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCNHR0QjR0dEI0dHRCP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==
"@

[System.Convert]::FromBase64String($icoBase64) | Set-Content -Path "assets\icon.ico" -Encoding Byte

Write-Host "Icon files created!" -ForegroundColor Green
Write-Host "Files created:" -ForegroundColor Cyan
Write-Host "   - assets/icon-256.svg (SVG version)" -ForegroundColor White
Write-Host "   - assets/icon.ico (Windows ICO)" -ForegroundColor White
