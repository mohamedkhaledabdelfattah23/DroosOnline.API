using Microsoft.EntityFrameworkCore;
using DroosOnline.API.Entities;


namespace DroosOnline.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {

        }

        public DbSet<User> Users { get; set; }

        public DbSet<Role> Roles { get; set; }

        public DbSet<UserRole> UserRoles { get; set; }
        public DbSet<Course> Courses { get; set; }
        
        public DbSet<Enrollment> Enrollments { get; set; }
  
        public DbSet<Lesson> Lessons { get; set; }
        public DbSet<RecordedLesson> RecordedLessons { get; set; }
        public DbSet<LessonResource> LessonResources { get; set; }
        public DbSet<Quiz> Quizzes { get; set; }
        public DbSet<QuizQuestion> QuizQuestions { get; set; }

        public DbSet<QuizAnswer> QuizAnswers { get; set; }
        public DbSet<QuizAttempt> QuizAttempts { get; set; }
        public DbSet<Assignment> Assignments { get; set; }
        public DbSet<ProgressTracking> ProgressTracking { get; set; }
        public  DbSet<LiveSession> LiveSessions { get;set;}

        public DbSet<AssignmentSubmission> AssignmentSubmissions { get; set; }
        public DbSet<StudentAnswer> StudentAnswers { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {


            base.OnModelCreating(modelBuilder);


            modelBuilder.Entity<UserRole>()
                .HasOne(x => x.User)
                .WithMany(x => x.UserRoles)
                .HasForeignKey(x => x.UserId);


            modelBuilder.Entity<UserRole>()
                .HasOne(x => x.Role)
                .WithMany(x => x.UserRoles)
                .HasForeignKey(x => x.RoleId);

            modelBuilder.Entity<Course>()
                .HasOne(c => c.Teacher)
                .WithMany() 
                .HasForeignKey(c => c.TeacherId)
                .OnDelete(DeleteBehavior.Cascade);





        }



    
    }
}
