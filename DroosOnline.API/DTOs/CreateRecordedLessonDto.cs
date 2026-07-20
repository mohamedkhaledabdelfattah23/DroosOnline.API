namespace DroosOnline.API.DTOs
{
    public class CreateRecordedLessonDto
    {


        public int LessonId { get; set; }

        public string VideoUrl { get; set; }

        public int Duration { get; set; } = 0;


    }
}
