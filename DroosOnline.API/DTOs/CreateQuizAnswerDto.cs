namespace DroosOnline.API.DTOs
{
    public class CreateQuizAnswerDto
    {
        public int QuestionId { get; set; }

        public string AnswerText { get; set; }

        public bool IsCorrect { get; set; }
    }
}
