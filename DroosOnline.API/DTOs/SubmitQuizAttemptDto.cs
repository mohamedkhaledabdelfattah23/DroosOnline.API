namespace DroosOnline.API.DTOs
{
    public class SubmitQuizAttemptDto
    {
        public int QuizId { get; set; }

        public List<int> SelectedAnswerIds { get; set; }
    }
}
