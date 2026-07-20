using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QuizAnswersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public QuizAnswersController(ApplicationDbContext context)
        {
            _context = context;
        }


        [HttpPost]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> CreateAnswer(CreateQuizAnswerDto dto)
        {
            var answer = new QuizAnswer
            {
                QuestionId = dto.QuestionId,
                AnswerText = dto.AnswerText,
                IsCorrect = dto.IsCorrect
            };

            _context.QuizAnswers.Add(answer);

            await _context.SaveChangesAsync();

            return Ok(answer);
        }
    }
}
