using DroosOnline.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;


namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET /api/Admin/users
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.PhoneNumber,
                    u.IsActive,
                    u.CreatedAt,
                    Role = u.UserRoles
                        .Select(ur => ur.Role != null ? ur.Role.Name : "Student")
                        .FirstOrDefault() ?? "Student"
                })
                .ToListAsync();

            return Ok(users);
        }

        // GET /api/Admin/courses
        [HttpGet("courses")]
        public async Task<IActionResult> GetAllCourses()
        {
            var courses = await _context.Courses
                .Select(c => new
                {
                    c.Id,
                    c.Title,
                    c.Description,
                    c.Price,
                    c.IsPublished,
                    c.ThumbnailUrl,
                    c.CreatedAt,
                    Teacher = new
                    {
                        Id = c.TeacherId,
                        FullName = _context.Users
                            .Where(u => u.Id == c.TeacherId)
                            .Select(u => u.FullName)
                            .FirstOrDefault() ?? "Unknown"
                    },
                    LessonsCount = _context.Lessons.Count(l => l.CourseId == c.Id),
                    StudentsCount = _context.Enrollments.Count(e => e.CourseId == c.Id)
                })
                .ToListAsync();

            return Ok(courses);
        }

        // GET /api/Admin/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var totalUsers = await _context.Users.CountAsync();

            var studentRoleId = await _context.Roles
                .Where(r => r.Name == "Student")
                .Select(r => r.Id)
                .FirstOrDefaultAsync();

            var teacherRoleId = await _context.Roles
                .Where(r => r.Name == "Teacher")
                .Select(r => r.Id)
                .FirstOrDefaultAsync();

            var students = await _context.UserRoles
                .CountAsync(ur => ur.RoleId == studentRoleId);

            var teachers = await _context.UserRoles
                .CountAsync(ur => ur.RoleId == teacherRoleId);

            var totalCourses = await _context.Courses.CountAsync();
            var publishedCourses = await _context.Courses.CountAsync(c => c.IsPublished);
            var totalEnrollments = await _context.Enrollments.CountAsync();

            return Ok(new
            {
                totalUsers,
                students,
                teachers,
                totalCourses,
                publishedCourses,
                totalEnrollments
            });
        }

        // DELETE /api/Admin/users/{userId}
        [HttpDelete("users/{userId}")]
        public async Task<IActionResult> DeleteUser(int userId)
        {
            var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            if (userId == adminId)
                return BadRequest("Cannot delete your own account.");

            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found");

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully" });
        }

        // DELETE /api/Admin/courses/{courseId}
        [HttpDelete("courses/{courseId}")]
        public async Task<IActionResult> DeleteCourse(int courseId)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) return NotFound("Course not found");

            _context.Courses.Remove(course);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Course deleted successfully" });
        }

        // PATCH /api/Admin/courses/{courseId}/toggle-publish
        [HttpPatch("courses/{courseId}/toggle-publish")]
        public async Task<IActionResult> TogglePublish(int courseId)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) return NotFound("Course not found");

            course.IsPublished = !course.IsPublished;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = course.IsPublished ? "Course published" : "Course unpublished",
                isPublished = course.IsPublished
            });
        }
    }
}
