# PowerShell script to create a proper ICO file
Add-Type -AssemblyName System.Drawing

$inputPath = "C:\Users\Wolf King\AI-Art-Tools\3d-asset-finder\assets\wolf-king-256.png"
$outputPath = "C:\Users\Wolf King\AI-Art-Tools\3d-asset-finder\assets\wolf-king-final.ico"

Write-Host "Creating proper ICO file from Wolf King logo..."

try {
    # Load the PNG image
    $bitmap = [System.Drawing.Image]::FromFile($inputPath)
    
    # Create icon from bitmap
    $icon = [System.Drawing.Icon]::FromHandle($bitmap.GetHicon())
    
    # Save as ICO
    $fileStream = [System.IO.FileStream]::new($outputPath, [System.IO.FileMode]::Create)
    $icon.Save($fileStream)
    $fileStream.Close()
    
    # Clean up
    $bitmap.Dispose()
    $icon.Dispose()
    
    Write-Host "✅ ICO file created successfully!"
    Write-Host "📍 Location: $outputPath"
    
    # Show file info
    $icoFile = Get-Item $outputPath
    Write-Host "📏 Size: $($icoFile.Length) bytes"
    
} catch {
    Write-Error "❌ Error creating ICO: $_"
}
