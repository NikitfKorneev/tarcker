# Базовый класс для процессоров
class TextProcessor:
    def process(self, text):
        raise NotImplementedError("Метод process должен быть реализован в подклассе")

# Примеры конкретных процессоров
class LowerCaseProcessor(TextProcessor):
    def process(self, text):
        return text.lower()

class RemovePunctuationProcessor(TextProcessor):
    def process(self, text):
        import string
        return text.translate(str.maketrans('', '', string.punctuation))

class StripProcessor(TextProcessor):
    def process(self, text):
        return text.strip()

class ReplaceSpacesProcessor(TextProcessor):
    def process(self, text):
        return ' '.join(text.split())

class CapitalizeProcessor(TextProcessor):
    def process(self, text):
        return text.capitalize()

class ReverseProcessor(TextProcessor):
    def process(self, text):
        return text[::-1]

# Основная функция
def process_text(text, processors):
    """
    Применяет список процессоров последовательно к тексту.
    
    Args:
        text: исходный текст
        processors: список экземпляров процессоров
        
    Returns:
        обработанный текст
    """
    result = text
    for processor in processors:
        result = processor.process(result)
    return result

# Альтернативная версия с использованием функций вместо классов
def process_text_functional(text, processors):
    """Версия с функциями вместо классов"""
    result = text
    for processor in processors:
        result = processor(result)
    return result

# Пример использования
if __name__ == "__main__":
    # Тестовый текст
    test_text = "  Hello,   World! This is a TEST...  "
    print(f"Исходный текст: '{test_text}'")
    
    # Пример 1: Базовая очистка текста
    processors1 = [
        LowerCaseProcessor(),
        RemovePunctuationProcessor(),
        StripProcessor(),
        ReplaceSpacesProcessor()
    ]
    
    result1 = process_text(test_text, processors1)
    print(f"Базовая очистка: '{result1}'")
    
    # Пример 2: Капитализация + очистка
    processors2 = [
        StripProcessor(),
        ReplaceSpacesProcessor(),
        CapitalizeProcessor()
    ]
    
    result2 = process_text(test_text, processors2)
    print(f"Капитализация: '{result2}'")
    
    # Пример 3: Реверс текста
    processors3 = [
        StripProcessor(),
        ReverseProcessor()
    ]
    
    result3 = process_text(test_text, processors3)
    print(f"Реверс: '{result3}'")
    
    # Пример с функциональным подходом
    def lowercase(text):
        return text.lower()
    
    def remove_punctuation(text):
        import string
        return text.translate(str.maketrans('', '', string.punctuation))
    
    def double_text(text):
        return text * 2
    
    functional_processors = [lowercase, remove_punctuation, str.strip, double_text]
    functional_result = process_text_functional(test_text, functional_processors)
    print(f"Функциональный подход: '{functional_result}'")
    
    # Пример с пустым списком процессоров
    empty_result = process_text(test_text, [])
    print(f"Без процессоров: '{empty_result}'")
