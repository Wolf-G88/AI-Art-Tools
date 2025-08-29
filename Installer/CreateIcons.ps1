# PowerShell script to create custom icons for AI Art Tools
Add-Type -AssemblyName System.Drawing

function Create-CustomIcon {
    param(
        [string]$FilePath,
        [string]$Text,
        [System.Drawing.Color]$BackColor,
        [System.Drawing.Color]$TextColor,
        [int]$Size = 256
    )
    
    # Create bitmap
    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    
    # Set high quality rendering
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
    
    # Fill background with gradient
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point($Size, $Size)),
        $BackColor,
        [System.Drawing.Color]::FromArgb(255, [Math]::Max(0, $BackColor.R - 40), [Math]::Max(0, $BackColor.G - 40), [Math]::Max(0, $BackColor.B - 40))
    )
    $graphics.FillEllipse($brush, 10, 10, $Size - 20, $Size - 20)
    
    # Create text
    $font = New-Object System.Drawing.Font("Segoe UI", [Math]::Floor($Size / 8), [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush($TextColor)
    $stringFormat = New-Object System.Drawing.StringFormat
    $stringFormat.Alignment = [System.Drawing.StringAlignment]::Center
    $stringFormat.LineAlignment = [System.Drawing.StringAlignment]::Center
    
    $rectF = New-Object System.Drawing.RectangleF(0, 0, $Size, $Size)
    $graphics.DrawString($Text, $font, $textBrush, $rectF, $stringFormat)
    
    # Save as ICO
    $bitmap.Save($FilePath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Cleanup
    $graphics.Dispose()
    $bitmap.Dispose()
    $brush.Dispose()
    $font.Dispose()
    $textBrush.Dispose()
    $stringFormat.Dispose()
}

# Create icons
Write-Host "Creating custom icons..."

# ComfyUI - Blue theme
Create-CustomIcon -FilePath "C:\Users\Wolf King\AI-Art-Tools\Installer\Icons\ComfyUI.png" -Text "CUI" -BackColor ([System.Drawing.Color]::DodgerBlue) -TextColor ([System.Drawing.Color]::White)

# Stable Diffusion WebUI - Orange theme  
Create-CustomIcon -FilePath "C:\Users\Wolf King\AI-Art-Tools\Installer\Icons\StableDiffusion.png" -Text "SD" -BackColor ([System.Drawing.Color]::DarkOrange) -TextColor ([System.Drawing.Color]::White)

# AI Art Tools - Purple theme
Create-CustomIcon -FilePath "C:\Users\Wolf King\AI-Art-Tools\Installer\Icons\AIArtTools.png" -Text "AI" -BackColor ([System.Drawing.Color]::DarkOrchid) -TextColor ([System.Drawing.Color]::White)

Write-Host "Icons created successfully!"
