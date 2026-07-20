namespace DroosOnline.API.Entities
{
    public class AssignmentSubmission
    {


        public int Id { get; set; }
        public int AssignmentId { get; set; }
        public Assignment Assignment { get; set; }
        public int StudentId { get; set; }
        public User Student { get; set; }
       
        public decimal? Grade { get; set; } 
        public DateTime SubmittedAt { get; set; }

        public string FilePath { get; set; }

      


    }
}
