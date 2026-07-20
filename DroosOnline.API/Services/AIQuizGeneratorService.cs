using DroosOnline.API.DTOs;
using System.Text;
using System.Text.Json;
namespace DroosOnline.API
{
    public class AIQuizGeneratorService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;

        public AIQuizGeneratorService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _config = config;
        }

        public async Task<List<GeneratedQuestionDto>> GenerateQuiz(string lessonText)
        {
            var apiKey = _config["AISettings:ApiKey"];
            var prompt =
           @"Generate 5 multiple choice questions from the lesson.

                Return ONLY JSON in this format:

                {
                  ""questions"": [
                    {
                      ""question"": ""string"",
                      ""answers"": [
                        { ""text"": ""string"", ""correct"": false },
                        { ""text"": ""string"", ""correct"": false },
                        { ""text"": ""string"", ""correct"": false },
                        { ""text"": ""string"", ""correct"": true }
                      ]
                    }
                  ]
                }

                No explanation. No markdown.

                Lesson:
                " + lessonText;
            var requestBody = new
            {
                model = "openai/gpt-3.5-turbo",
                messages = new[]
                {
                new
                {
                    role = "user",
                    content = prompt
                }
            }
            };

            var json = JsonSerializer.Serialize(requestBody);

            var request = new HttpRequestMessage(
                HttpMethod.Post,
                "https://openrouter.ai/api/v1/chat/completions"
            );

            request.Headers.Add("Authorization", $"Bearer {apiKey}");

            request.Content = new StringContent(
                json,
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.SendAsync(request);
            var responseBody = await response.Content.ReadAsStringAsync();

         
            if (!response.IsSuccessStatusCode)
                throw new Exception($"AI API failed: {responseBody}");

            using var doc = JsonDocument.Parse(responseBody);

           
            if (!doc.RootElement.TryGetProperty("choices", out var choices))
                throw new Exception($"No choices in response: {responseBody}");

            var aiText = choices[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            
            aiText = aiText?.Trim();
            if (aiText?.StartsWith("```json") == true)
                aiText = aiText.Replace("```json", "").Replace("```", "").Trim();
            else if (aiText?.StartsWith("```") == true)
                aiText = aiText.Replace("```", "").Trim();

           
            if (string.IsNullOrWhiteSpace(aiText))
                throw new Exception("AI returned empty response");

            try
            {
                var parsedQuiz = JsonSerializer.Deserialize<GeneratedQuizDto>(aiText);

                if (parsedQuiz?.questions == null || !parsedQuiz.questions.Any())
                    throw new Exception("AI returned no questions");

                return parsedQuiz.questions;
            }
            catch (JsonException ex)
            {
                throw new Exception($"Failed to parse AI response: {aiText}\nError: {ex.Message}");
            }

        }


    }
         

}