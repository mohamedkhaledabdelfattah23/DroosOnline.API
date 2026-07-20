using DroosOnline.API.Entities;

namespace DroosOnline.API.Entities
{
    public class LessonResource
    {

        public int Id { get; set; }

        public int LessonId { get; set; }

        public string FileName { get; set; }

        public string FilePath { get; set; }

        public DateTime UploadedAt { get; set; }

        public Lesson Lesson { get; set; }


    }
}
