using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QuizQuestionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public QuizQuestionsController(ApplicationDbContext context)
        {
            _context = context;
        }


        [HttpPost]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> CreateQuestion(CreateQuizQuestionDto dto)
        {
            var question = new QuizQuestion
            {
                QuizId = dto.QuizId,
                QuestionText = dto.QuestionText
            };

            _context.QuizQuestions.Add(question);

            await _context.SaveChangesAsync();

            return Ok(question);
        }
    }
}
