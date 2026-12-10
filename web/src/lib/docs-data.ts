export const languages = [
  { id: 'curl', label: 'cURL' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'nodejs', label: 'Node.js' },
  { id: 'python', label: 'Python' },
  { id: 'php', label: 'PHP' },
  { id: 'java', label: 'Java' },
  { id: 'golang', label: 'Go' }
] as const;

export type LanguageId = (typeof languages)[number]['id'];

export const statusCodes = [
  { code: '200', cls: 'c2xx', label: 'OK', desc: 'Request successful, result returned in the response body.' },
  { code: '400', cls: 'c4xx', label: 'Bad Request', desc: 'Missing or invalid parameters in the request.' },
  { code: '404', cls: 'c4xx', label: 'Not Found', desc: 'Endpoint does not exist.' },
  { code: '429', cls: 'c429', label: 'Too Many Requests', desc: 'Rate limit exceeded, client is temporarily banned.' },
  { code: '500', cls: 'c5xx', label: 'Internal Server Error', desc: 'Unexpected error occurred on the server.' }
];

export const responseExamples = [
  {
    badge: 'ok',
    status: '200 OK',
    label: 'Success',
    body: JSON.stringify(
      {
        creator: import.meta.env.CREATOR_NAME || 'Danzz',
        status: true,
        result: [
          {
            title: 'Billie Eilish - WILDFLOWER (Official Lyric Video)',
            thumbnail: 'https://i.ytimg.com/vi/l08Zw-RY__Q/hq720.jpg',
            duration: '4.22',
            uploaded: '2 tahun yang lalu',
            views: '382.992.956 x ditonton',
            url: 'https://youtu.be/l08Zw-RY__Q',
            videoId: 'l08Zw-RY__Q'
          }
        ]
      },
      null,
      2
    )
  },
  {
    badge: 'err',
    status: '500 Internal Server Error',
    label: 'Error',
    body: JSON.stringify({ creator: import.meta.env.CREATOR_NAME || 'Danzz', status: false, message: 'Internal server error' }, null, 2)
  },
  {
    badge: 'limit',
    status: '429 Too Many Requests',
    label: 'Rate Limited',
    body: JSON.stringify(
      { creator: import.meta.env.CREATOR_NAME || 'Danzz', status: false, message: 'Too many requests. You are temporarily banned' },
      null,
      2
    )
  }
];

export function buildExampleSnippets(origin: string, endpoint: string): Record<LanguageId, string> {
  const url = `${origin}${endpoint}`;

  return {
    curl: `curl -X GET "${url}"`,

    javascript: `fetch("${url}")
  .then(res => res.json())
  .then(data => console.log(data));`,

    nodejs: `const https = require("https");

https.get("${url}", (res) => {
  let data = "";

  res.on("data", chunk => data += chunk);
  res.on("end", () => console.log(JSON.parse(data)));
});`,

    python: `import requests

response = requests.get("${url}")
print(response.json())`,

    php: `<?php

$response = file_get_contents("${url}");
$data = json_decode($response, true);
print_r($data);`,

    java: `HttpClient client = HttpClient.newHttpClient();

HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${url}"))
    .GET()
    .build();

HttpResponse<String> response = client.send(
    request,
    HttpResponse.BodyHandlers.ofString()
);

System.out.println(response.body());`,

    golang: `resp, err := http.Get("${url}")

if err != nil {
    panic(err)
}

defer resp.Body.Close()

body, _ := io.ReadAll(resp.Body)
fmt.Println(string(body))`
  };
}
