Add-Type -AssemblyName System.Windows.Forms,System.Drawing

# Vollbild-Form erstellen
$f = New-Object System.Windows.Forms.Form
$f.FormBorderStyle = 'None'
$f.WindowState = 'Maximized'
$f.TopMost = $true
$f.BackColor = 'Red'
$f.Opacity = 0.95    # kann z.B. auf 0.7 reduziert werden, wenn's weniger intensiv sein soll

# Esc zum Schließen erlauben
$f.KeyPreview = $true
$f.Add_KeyDown({ param($s,$e) 
    if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Escape) { $f.Close() }
})

# Timer: nach X ms schließen (hier 300 ms)
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 300
$timer.Add_Tick({ $timer.Stop(); $f.Close() })
$timer.Start()

[System.Windows.Forms.Application]::Run($f)
