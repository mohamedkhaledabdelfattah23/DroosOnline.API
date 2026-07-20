using Azure;
using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using DroosOnline.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QuizzesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly AIQuizGeneratorService _aiService;
        private readonly FileTextExtractionService _extractor;

        public QuizzesController(
            ApplicationDbContext context,
            AIQuizGeneratorService aiService,
            FileTextExtractionService extractor)
        {
            _context = context;
            _aiService = aiService;
            _extractor = extractor;
        }


        [HttpPost]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> CreateQuiz(CreateQuizDto dto)
        {
            var quiz = new Quiz
            {
                LessonId = dto.LessonId,
                Title = dto.Title,
                CreatedAt = DateTime.Now
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            return Ok(quiz);
        }


        [HttpGet("{quizId}/full")]
        [Authorize]
        public async Task<IActionResult> GetQuizWithQuestions(int quizId)
        {
            var quiz = await _context.Quizzes
                .FirstOrDefaultAsync(q => q.Id == quizId);

            if (quiz == null)
                return NotFound("Quiz not found");

            var questions = await _context.QuizQuestions
                .Where(q => q.QuizId == quizId)
                .Select(q => new QuestionDto
                {
                    Id = q.Id,
                    QuestionText = q.QuestionText ?? "",
                    Answers = _context.QuizAnswers
                        .Where(a => a.QuestionId == q.Id)
                        .Select(a => new AnswerDto
                        {
                            Id = a.Id,
                            AnswerText = a.AnswerText ?? "",
                            IsCorrect = a.IsCorrect
                        }).ToList()
                }).ToListAsync();

           
            return Ok(new
            {
                id = quiz.Id,
                title = quiz.Title,
                questions = questions  
            });
        }



        [HttpPost("{lessonId}/generate-ai-quiz")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> GenerateQuizFromLesson(int lessonId)
        {
            var resources = await _context.LessonResources
                .Where(r => r.LessonId == lessonId)
                .ToListAsync();

            if (!resources.Any())
                return BadRequest("No lesson resources found");


            string extractedText = "";

            foreach (var file in resources)
            {
                try
                {
                   
                    var filePath = file.FilePath;

                    
                    if (filePath.StartsWith("wwwroot/") || filePath.StartsWith("wwwroot\\"))
                        filePath = filePath.Substring("wwwroot/".Length);

                   
                    filePath = filePath.TrimStart('/').TrimStart('\\');

                    
                    var fullPath = Path.Combine(
                        Directory.GetCurrentDirectory(),
                        "wwwroot",
                        filePath
                    );

                    fullPath = Path.GetFullPath(fullPath); 

                    if (System.IO.File.Exists(fullPath))
                        extractedText += _extractor.ExtractText(fullPath);
                    else
                        Console.WriteLine($"File not found: {fullPath}");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Failed to extract: {ex.Message}");
                }
            }


            extractedText = extractedText.Substring(
                0,
                Math.Min(extractedText.Length, 4000)
            );


            var generatedQuestions =
                           await _aiService.GenerateQuiz(extractedText);


            
            var quiz = new Quiz
            {
                LessonId = lessonId,
                Title = "AI Generated Quiz",
                CreatedAt = DateTime.Now
            };

            _context.Quizzes.Add(quiz);

            await _context.SaveChangesAsync();


         

            foreach (var q in generatedQuestions)
            {
                if (string.IsNullOrWhiteSpace(q.question)) continue;

                var question = new QuizQuestion
                {
                    QuizId = quiz.Id,
                    QuestionText = q.question
                };

                _context.QuizQuestions.Add(question);
                await _context.SaveChangesAsync();

                if (q.answers == null) continue;

                foreach (var ans in q.answers)
                {
                    if (ans == null || string.IsNullOrWhiteSpace(ans.text)) continue;

                    _context.QuizAnswers.Add(new QuizAnswer
                    {
                        QuestionId = question.Id,
                        AnswerText = ans.text,
                        IsCorrect = ans.correct
                    });
                }
            }

            await _context.SaveChangesAsync();


            return Ok(new
            {
                message = "AI Quiz Generated Successfully",
                quizId = quiz.Id
            });
        }

        [HttpPost("{quizId}/submit")]
        [Authorize(Roles = "Student")] 
        public async Task<IActionResult> SubmitQuiz(int quizId, SubmitQuizDto dto)
        {

            var studentId = int.Parse(
                   User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
            

            if (studentId == null)
                return Unauthorized("User ID not found in token");

            
            var quizQuestions = await _context.QuizQuestions
                .Where(q => q.QuizId == quizId)
                .ToListAsync();

            if (!quizQuestions.Any())
                return NotFound("Quiz not found or has no questions");

            int score = 0;

            
            var attempt = new QuizAttempt
            {
                QuizId = quizId,
                StudentId = studentId,
                AttemptDate = DateTime.Now,
                TotalQuestions = quizQuestions.Count
            };

            _context.QuizAttempts.Add(attempt);
            await _context.SaveChangesAsync(); 

           
            foreach (var answer in dto.Answers)
            {
                var correctAnswer = await _context.QuizAnswers
                    .FirstOrDefaultAsync(a => a.QuestionId == answer.QuestionId && a.IsCorrect == true);

            
                bool isCorrect = correctAnswer != null && correctAnswer.Id == answer.SelectedAnswerId;

                if (isCorrect)
                    score++;

                var studentAnswer = new StudentAnswer
                {
                    AttemptId = attempt.Id,
                    QuestionId = answer.QuestionId,
                    SelectedAnswerId = answer.SelectedAnswerId,
                    IsCorrect = isCorrect
                };

                _context.StudentAnswers.Add(studentAnswer);
            }


            attempt.Score = score;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Quiz submitted successfully",
                score,
                total = attempt.TotalQuestions
            });
        }


        [Authorize(Roles = "Admin,Teacher")]
        [HttpPost("create-quiz")]
        public async Task<IActionResult> CreateQuizForLesson([FromBody] CreateQuizDto dto)
        {
            var quiz = new Quiz
            {
                LessonId = dto.LessonId,
                Title = dto.Title,
                CreatedAt = DateTime.UtcNow
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            
            return Ok(new
            {
                id = quiz.Id,
                title = quiz.Title,
                lessonId = quiz.LessonId
            });
        }





    }
}