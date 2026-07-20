namespace DroosOnline.API.Entities
{
    public class ProgressTracking
    {

        public int Id { get; set; }
        public int StudentId { get; set; }
        public User Student { get; set; }
        public int LessonId { get; set; }
        public Lesson Lesson { get; set; }
        public bool IsCompleted { get; set; }
        public DateTime? LastAccessed { get; set; }
    }
}
