# Twitter Viral Tweets Scraper

A Chrome extension that scrapes and filters viral tweets (80+ likes) from any Twitter account.

## Features

- **Easy Username Input**: Enter a Twitter username to scrape their tweets
- **Viral Tweet Filtering**: Automatically filters tweets with 80+ likes
- **Engagement Metrics**: Displays likes, retweets, and replies for each tweet
- **Direct Links**: Click on tweets to view them directly on Twitter
- **Clean UI**: Modern and intuitive interface

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in the top right)
4. Click "Load unpacked"
5. Select the folder containing this extension
6. The extension will appear in your extensions menu

## Usage

1. Click the extension icon in your Chrome toolbar
2. Enter a Twitter username (with or without @)
3. Click "Scrape Viral Tweets"
4. The extension will:
   - Navigate to the user's Twitter profile (if not already there)
   - Extract all tweets with 80+ likes
   - Display them sorted by engagement
5. Click "View on Twitter" to visit individual tweets

## How It Works

- **Content Script**: Runs on Twitter pages and extracts tweet data from the DOM
- **Popup UI**: Provides the interface for username input and results display
- **Background Worker**: Manages extension lifecycle

## Technical Details

- **Manifest V3**: Modern Chrome extension standard
- **No External APIs**: Uses DOM scraping to avoid API rate limits
- **Responsive Design**: Works with different screen sizes

## Limitations

- Only works when viewing a Twitter/X page in the browser
- Requires manual page scrolling for full account history (currently loads visible tweets)
- Twitter/X may update DOM selectors, which could affect functionality

## Future Improvements

- Add pagination support to scrape entire account history
- Export results to CSV/JSON
- Add filtering by date range or retweet count
- Support for multiple accounts comparison
