$ErrorActionPreference='Stop'
$voice=New-Object -ComObject SAPI.SpVoice
$token=New-Object -ComObject SAPI.SpObjectToken
$token.SetId('HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Speech_OneCore\Voices\Tokens\MSTTS_V110_zhCN_HuihuiM')
$voice.Voice=$token
$lines=Get-Content src/voiceLines.json -Raw | ConvertFrom-Json -AsHashtable
New-Item -ItemType Directory -Force public/huihui | Out-Null
foreach($id in $lines.Keys){
 $line=$lines[$id]
 $dest="public/huihui/$($line.file).mp3"
 if($line.speaker -ne 'huihui'){continue}
 if((Test-Path $dest) -or (Test-Path "public/mimo/v1/soda/$($line.file).mp3")){continue}
 $stream=New-Object -ComObject SAPI.SpFileStream
 $wav=Join-Path $env:TEMP "$($line.file).wav"
 $stream.Open($wav,3,$false)
 $voice.AudioOutputStream=$stream
 [void]$voice.Speak($line.text,0)
 $stream.Close()
 ffmpeg -loglevel error -i $wav -b:a 48k $dest
 if($LASTEXITCODE){throw $id}
 Remove-Item -LiteralPath $wav
}
