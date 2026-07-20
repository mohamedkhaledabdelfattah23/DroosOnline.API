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
    public class EnrollmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EnrollmentsController(ApplicationDbContext context)
        {
            _context = context;
        }

       
        [HttpPost]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> Enroll(int courseId)
        {
            var studentId = int.Parse(
                User.FindFirstValue(ClaimTypes.NameIdentifier)
            );

            var exists = await _context.Enrollments
                .AnyAsync(e => e.StudentId == studentId && e.CourseId == courseId);

            if (exists)
                return BadRequest("Already enrolled in this course");

            var enrollment = new Enrollment
            {
                StudentId = studentId,
                CourseId = courseId
            };

            _context.Enrollments.Add(enrollment);
            await _context.SaveChangesAsync();

            return Ok("Enrollment successful 🎉");
        }


   



        [HttpGet("my-courses")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> MyCourses()
        {
            var studentId = int.Parse(
                User.FindFirstValue(ClaimTypes.NameIdentifier)
            );

            var courses = await _context.Enrollments
                .Where(e => e.StudentId == studentId)

                .Select(e => new
                {
                    e.Id,
                    e.EnrolledAt,
                    CourseId = e.Course.Id,
                    Title = e.Course.Title,
                    Description = e.Course.Description,
                    Price = e.Course.Price,
                    ThumbnailUrl = e.Course.ThumbnailUrl,
                    TeacherName = e.Course.Teacher.FullName,  
                    LessonsCount = e.Course.Lessons.Count(),   
                })
                .ToListAsync();

            return Ok(courses);
        }






    }
}