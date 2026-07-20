
using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

[Route("api/[controller]")]
    [ApiController]
    public class QuizAttemptsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public QuizAttemptsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> SubmitQuizAttempt(SubmitQuizAttemptDto dto)
        {
        var studentId = int.Parse(User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier) ?? "0");

        var correctAnswers = await _context.QuizAnswers
                .Where(a => dto.SelectedAnswerIds.Contains(a.Id) && a.IsCorrect)
                .CountAsync();

            var attempt = new QuizAttempt
            {
                QuizId = dto.QuizId,
                StudentId = studentId,
                Score = correctAnswers,
                AttemptDate = DateTime.Now
            };

            _context.QuizAttempts.Add(attempt);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                Score = correctAnswers
            });
        }
    }

