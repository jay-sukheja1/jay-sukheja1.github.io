# Sync Substack Notes into public/resources/posts.json from your local machine
$ErrorActionPreference = "Stop"

$handle = "jaykun1"
$userId = 469336356
$notesUrl = "https://substack.com/api/v1/reader/feed/profile/$userId"
$outputPath = Join-Path $PSScriptRoot "..\..\public\resources\posts.json"

$resp = Invoke-RestMethod -Uri $notesUrl -Headers @{ "User-Agent" = "Mozilla/5.0" }
$notes = @(
  $resp.items |
    Where-Object { $_.context.type -eq "note" -and $_.comment.user_id -eq $userId } |
    Select-Object -First 20 |
    ForEach-Object {
      $body = ($_.comment.body -replace "`r", "").Trim()
      $lines = @($body -split "`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" })
      $first = if ($lines.Count -gt 0) { $lines[0] } else { $body }
      $title = if ($first.Length -gt 100) { $first.Substring(0, 97) + "..." } else { $first }
      $rest = if ($lines.Count -gt 1) { ($lines[1..($lines.Count - 1)] -join " ").Trim() } else { "" }
      $excerpt = if ($rest.Length -gt 160) { $rest.Substring(0, 157) + "..." } else { $rest }
      $rawDate = $_.comment.date
      $dt = if ($rawDate -is [DateTime] -or $rawDate -is [DateTimeOffset]) {
        [DateTimeOffset]$rawDate
      } else {
        [DateTimeOffset]::Parse([string]$rawDate, [System.Globalization.CultureInfo]::InvariantCulture)
      }

      [PSCustomObject]@{
        type        = "note"
        title       = $title
        link        = "https://substack.com/@$handle/note/c-$($_.comment.id)"
        date        = $dt.ToString("yyyy-MM-dd")
        displayDate = $dt.ToString("MMM dd, yyyy")
        readTime    = "Note"
        excerpt     = $excerpt
      }
    }
)

$payload = @{
  publication = "https://$handle.substack.com"
  posts       = $notes
}

$payload | ConvertTo-Json -Depth 4 | Set-Content -Path $outputPath -Encoding UTF8
Write-Host "Synced $($notes.Count) notes to public/resources/posts.json"
