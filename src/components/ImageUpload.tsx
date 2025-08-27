import { useState, useRef, useEffect } from 'react';
import { Upload, Image, Download, RotateCcw } from 'lucide-react';
import api from '../utils/axios';
import './ImageUpload.css';

interface DetectionResponse {
  plate_text?: string;
  confidence?: number;
}

const ImageUpload = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [resultImage, setResultImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [detectionResult, setDetectionResult] = useState<DetectionResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Component unmount olduğunda blob URL'lerini temizle
  useEffect(() => {
    return () => {
      if (resultImage && resultImage.startsWith('blob:')) {
        URL.revokeObjectURL(resultImage);
      }
    };
  }, [resultImage]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Dosya türü kontrolü
      if (!file.type.startsWith('image/')) {
        setError('Lütfen geçerli bir resim dosyası seçin.');
        return;
      }

      // Dosya boyutu kontrolü (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Dosya boyutu 5MB\'dan küçük olmalıdır.');
        return;
      }

      setSelectedFile(file);
      setError('');
      setResultImage('');
      setDetectionResult(null);

      // Preview oluştur
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Lütfen bir resim seçin.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await api.post('/plaka/detect-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'blob', // Resim dosyası olarak al
      });

      // Blob'u URL'e çevir
      const imageUrl = URL.createObjectURL(response.data);
      setResultImage(imageUrl);
      
      // Response headers'dan plaka bilgilerini al (eğer varsa)
      const plateText = response.headers['x-plate-text'];
      const confidence = response.headers['x-confidence'];
      
      if (plateText || confidence) {
        setDetectionResult({
          plate_text: plateText,
          confidence: confidence ? parseFloat(confidence) : undefined
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Resim işlenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    
    // Blob URL'ini temizle
    if (resultImage && resultImage.startsWith('blob:')) {
      URL.revokeObjectURL(resultImage);
    }
    setResultImage('');
    
    setError('');
    setDetectionResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    if (resultImage) {
      const link = document.createElement('a');
      link.href = resultImage;
      link.download = 'plaka_tanima_sonucu.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="image-upload-container">
      <div className="upload-card">
        <div className="upload-header">
          <h1>Plaka Tanıma Sistemi</h1>
          <p>Resim yükleyin ve plaka tanıma işlemini başlatın</p>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="file-upload-area">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="file-input"
              id="file-input"
            />
            <label htmlFor="file-input" className="file-label">
              <Upload size={48} />
              <span>Resim Seçin veya Sürükleyin</span>
              <small>PNG, JPG, JPEG (Max: 5MB)</small>
            </label>
          </div>

          {previewUrl && (
            <div className="preview-section">
              <h3>Seçilen Resim</h3>
              <div className="image-preview">
                <img src={previewUrl} alt="Preview" />
              </div>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <div className="button-group">
            <button
              type="submit"
              disabled={!selectedFile || isLoading}
              className="submit-button"
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  İşleniyor...
                </>
              ) : (
                <>
                  <Image size={20} />
                  Plaka Tanıma Başlat
                </>
              )}
            </button>

            {selectedFile && (
              <button
                type="button"
                onClick={handleReset}
                className="reset-button"
              >
                <RotateCcw size={20} />
                Sıfırla
              </button>
            )}
          </div>
        </form>

        {resultImage && (
          <div className="result-section">
            <h3>Tanıma Sonucu</h3>
            <div className="result-image">
              <img src={resultImage} alt="Detection Result" />
            </div>
            
            {detectionResult && (
              <div className="result-info">
                {detectionResult.plate_text && (
                  <div className="result-item">
                    <strong>Plaka:</strong> {detectionResult.plate_text}
                  </div>
                )}
                {detectionResult.confidence && (
                  <div className="result-item">
                    <strong>Güven:</strong> %{(detectionResult.confidence * 100).toFixed(2)}
                  </div>
                )}
              </div>
            )}

            <button onClick={handleDownload} className="download-button">
              <Download size={20} />
              Sonucu İndir
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;
