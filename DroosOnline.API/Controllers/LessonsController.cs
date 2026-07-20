using DroosOnline.API.DTOs;
using DroosOnline.API.Data;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LessonsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LessonsController(ApplicationDbContext context)
        {
            _context = context;
        }

      
        [Authorize(Roles = "Teacher")]
        [HttpPost("create-lesson")]
        public async Task<IActionResult> CreateLesson([FromBody] LessonCreateDto lessonDto)
        {
            if (lessonDto == null)
                return BadRequest("complete the Request");

            var newLesson = new Lesson
            {
                Title = lessonDto.Title ?? "",
                Description = lessonDto.Description ?? "",
                LessonOrder = lessonDto.LessonOrder,
                CourseId = lessonDto.CourseId,
                
                CreatedAt = DateTime.UtcNow
            };
            newLesson.LessonType = lessonDto.LessonType ?? "Recorded";

            _context.Lessons.Add(newLesson);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                id = newLesson.Id,
                lessonId = newLesson.Id,
                message = "Lesson created successfully"
            });
        }

      
        [HttpGet("course/{courseId}")]
        [Authorize(Roles = "Student,Teacher")]
        public async Task<IActionResult> GetLessonsByCourse(int courseId)
        {
            var userId = int.Parse(
                User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier).Value
            );

            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value
                       ?? User.FindFirst("http://schemas.microsoft.com/ws/2008/06/identity/claims/role")?.Value;

            if (role == "Student")
            {
                var isEnrolled = await _context.Enrollments.AnyAsync(e =>
                    e.StudentId == userId && e.CourseId == courseId
                );
                if (!isEnrolled) return Forbid();
            }

            if (role == "Teacher")
            {
                var isCourseOwner = await _context.Courses.AnyAsync(c =>
                    c.Id == courseId && c.TeacherId == userId
                );
                if (!isCourseOwner) return Forbid();
            }

            var lessons = await _context.Lessons
                .Where(l => l.CourseId == courseId)
                .OrderBy(l => l.LessonOrder)
                .Select(l => new
                {
                    l.Id,
                    Title = l.Title ?? "",
                    Description = l.Description ?? "",
                    l.LessonOrder,
                    LessonType = l.LessonType ?? "",
                    l.CreatedAt,
                    Quizzes = _context.Quizzes
                        .Where(q => q.LessonId == l.Id)
                        .Select(q => new { q.Id, q.Title })
                        .ToArray()
                })
                .ToListAsync();

            return Ok(lessons);
        }

       
        [Authorize(Roles = "Teacher")]
        [HttpDelete("{lessonId}")]
        public async Task<IActionResult> DeleteLesson(int lessonId)
        {
            var teacherId = int.Parse(
                User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier).Value
            );

            var lesson = await _context.Lessons
                .Include(l => l.Course)
                .FirstOrDefaultAsync(l => l.Id == lessonId);

            if (lesson == null) return NotFound();
            if (lesson.Course.TeacherId != teacherId) return Forbid();

            
            var resources = _context.LessonResources.Where(r => r.LessonId == lessonId);
            _context.LessonResources.RemoveRange(resources);

           
            var recorded = _context.RecordedLessons.Where(r => r.LessonId == lessonId);
            _context.RecordedLessons.RemoveRange(recorded);

           
            var liveSessions = _context.LiveSessions.Where(l => l.LessonId == lessonId);
            _context.LiveSessions.RemoveRange(liveSessions);

           
            var quizzes = await _context.Quizzes
                .Where(q => q.LessonId == lessonId)
                .ToListAsync();

            foreach (var quiz in quizzes)
            {
               
                var attempts = await _context.QuizAttempts
                    .Where(a => a.QuizId == quiz.Id)
                    .ToListAsync();

                foreach (var attempt in attempts)
                {
                  
                    var studentAnswers = _context.StudentAnswers
                        .Where(sa => sa.AttemptId == attempt.Id);
                    _context.StudentAnswers.RemoveRange(studentAnswers);
                }
                _context.QuizAttempts.RemoveRange(attempts);

               
                var questions = await _context.QuizQuestions
                    .Where(q => q.QuizId == quiz.Id)
                    .ToListAsync();

                foreach (var question in questions)
                {
                    var answers = _context.QuizAnswers
                        .Where(a => a.QuestionId == question.Id);
                    _context.QuizAnswers.RemoveRange(answers);
                }
                _context.QuizQuestions.RemoveRange(questions);
            }
            _context.Quizzes.RemoveRange(quizzes);

            
            var progress = _context.ProgressTracking
                .Where(p => p.LessonId == lessonId);
            _context.ProgressTracking.RemoveRange(progress);

           
            _context.Lessons.Remove(lesson);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Lesson deleted successfully" });
        }
    }
}