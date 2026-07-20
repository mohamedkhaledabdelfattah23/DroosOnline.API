namespace DroosOnline.API.DTOs
{
    public class CreateLessonDto
    {
        public int CourseId { get; set; }

        public string Title { get; set; }

        public string Description { get; set; }

        public int LessonOrder { get; set; }

        public string? LessonType { get; set; }
    }
}