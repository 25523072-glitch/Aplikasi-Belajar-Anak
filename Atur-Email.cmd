@echo off
cd /d "%~dp0"
if not exist storage mkdir storage
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $file='storage/mail.json'; if(Test-Path $file){$m=Get-Content -Raw $file | ConvertFrom-Json} else {$m=[pscustomobject]@{from=(Read-Host 'Gmail pengirim');admin=(Read-Host 'Email pemulihan admin')}}; Write-Host ('Pengirim: '+$m.from); $s=Read-Host 'Masukkan sandi aplikasi Google 16 karakter, bukan sandi akun Google' -AsSecureString; $p=([System.Net.NetworkCredential]::new('',$s)).Password -replace '\s',''; if($p.Length -ne 16){throw 'Panjang sandi aplikasi salah. Tidak disimpan.'}; $m | Add-Member -Force NoteProperty password $p; [IO.File]::WriteAllText([IO.Path]::GetFullPath($file),($m | ConvertTo-Json),[Text.UTF8Encoding]::new($false)); Write-Host 'Tersimpan di storage/mail.json. Rahasiakan file ini. Uji lewat Lupa kata sandi.'"
pause
