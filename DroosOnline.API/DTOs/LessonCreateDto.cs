namespace DroosOnline.API.DTOs
{
    public class LessonCreateDto
    {

        public string Title { get; set; }
        public string Description { get; set; }
        public int LessonOrder { get; set; }
        public int CourseId { get; set; }
        public string? LessonType { get; set; }


    }
}
